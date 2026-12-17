import "server-only";

import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { generateRegistrationId } from "@/lib/ids";
import { slugify } from "@/lib/utils";
import {
  Candidate,
  Company,
  EmployerDesk,
  EmployerRequest,
  Event,
  EventRegistration,
  HomepageSection,
  Job,
} from "@/models";
import { updateApplicationStatus } from "@/services/applications";
import { emailEmployerDecision } from "@/services/emails";
import type { ApplicationStatus } from "@/types";
import { getModel } from "./query";
import { resources, type ResourceConfig } from "./resources";
import type { ActionState } from "./resource-utils";

type Doc = Record<string, unknown>;

export type SaveContext = {
  config: ResourceConfig;
  mode: "create" | "update";
  id?: string;
  /** flat dotted fields that will be written */
  flat: Record<string, unknown>;
  /** fields intentionally not written by the generic save (handled by a service) */
  omitted: Record<string, unknown>;
  before: Doc | null;
  adminId: string;
};

/* ─────────────── helpers ─────────────── */

export async function recomputeEventCounts(eventId: unknown) {
  if (!eventId || !mongoose.isValidObjectId(String(eventId))) return;
  const id = String(eventId);
  const jobs = await Job.find({
    event: id,
    isDeleted: { $ne: true },
    status: "published",
    hiringStatus: "open",
  })
    .select("company")
    .lean();
  const desks = await EmployerDesk.find({ event: id, isDeleted: { $ne: true } })
    .select("companies")
    .lean();
  const companies = new Set<string>();
  for (const j of jobs as Doc[]) if (j.company) companies.add(String(j.company));
  for (const d of desks as Doc[]) for (const c of (d.companies as unknown[]) || []) companies.add(String(c));
  await Event.updateOne({ _id: id }, { jobCount: jobs.length, companyCount: companies.size });
}

export async function recomputeCompany(companyId: unknown) {
  if (!companyId || !mongoose.isValidObjectId(String(companyId))) return;
  const count = await Job.countDocuments({
    company: String(companyId),
    isDeleted: { $ne: true },
    status: "published",
    hiringStatus: "open",
  });
  await Company.updateOne({ _id: String(companyId) }, { opportunitiesCount: count });
}

export async function uniqueSlug(config: ResourceConfig, base: string, excludeId?: string) {
  const model = getModel(config);
  const root = slugify(base) || `${config.key}-${Date.now().toString(36)}`;
  let slug = root;
  for (let i = 2; i < 50; i++) {
    const exists = await model.exists({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    });
    if (!exists) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}

/* ─────────────── before save ─────────────── */

/** May mutate ctx.flat. Returns an error message to abort. */
export async function beforeSave(ctx: SaveContext): Promise<string | void> {
  await connectDB();
  const { config, mode, flat } = ctx;

  switch (config.key) {
    case "testimonials": {
      const visible = flat.isVisible ?? ctx.before?.isVisible;
      const consent = flat.consentRecorded ?? ctx.before?.consentRecorded;
      if (visible && !consent) return "Record written consent before making a testimonial visible.";
      break;
    }

    case "candidates": {
      if (mode === "create") {
        flat.registrationId = generateRegistrationId("BRS");
        flat.consentAccepted = flat.consentAccepted ?? false;
        const dup = await Candidate.exists({ mobile: flat.mobile, isDeleted: { $ne: true } });
        if (dup) return "A candidate with this mobile number already exists.";
      }
      break;
    }

    case "registrations": {
      if (mode === "create") {
        flat.registrationId = generateRegistrationId("EVT");
      }
      if (flat.status === "checked_in" && ctx.before?.status !== "checked_in") {
        flat.checkedInAt = new Date();
      }
      break;
    }

    case "applications": {
      if (mode === "create") {
        const job = await Job.findById(flat.job).select("company event").lean<Doc>();
        if (!job) return "Selected job was not found.";
        flat.company = job.company;
        if (job.event) flat.event = job.event;
        flat.timeline = [{ status: flat.status || "submitted", note: "Created by admin", at: new Date(), by: ctx.adminId }];
      }
      break;
    }

    case "jobs": {
      const trade = String(flat.trade || ctx.before?.trade || "").trim();
      if (!trade) return "Enter the trade or job category.";
      flat.trade = trade;
      flat["title.en"] = trade;
      flat["title.hi"] = trade;
      if (mode === "create") {
        flat.status = "published";
        flat.hiringStatus = "open";
      }
      break;
    }

    case "events": {
      const start = flat.startsAt as Date | undefined;
      const end = flat.endsAt as Date | null | undefined;
      if (start && end && end < start) return "Event end time must be after the start time.";
      break;
    }

    case "homepage": {
      if (mode === "create" && flat.displayOrder == null) {
        const last = await HomepageSection.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean<Doc>();
        flat.displayOrder = Number(last?.displayOrder ?? -1) + 1;
      }
      break;
    }

    case "media":
    case "pages": {
      if (flat.status === "published" && !flat.publishedAt && !ctx.before?.publishedAt && config.key === "media") {
        flat.publishedAt = new Date();
      }
      break;
    }
  }
}

/** Fields that must not be written through the generic update (handled by a service). */
export function omittedOnUpdate(config: ResourceConfig): string[] {
  return config.key === "applications" ? ["status", "interviewAt"] : [];
}

/* ─────────────── after save ─────────────── */

export async function afterSave(ctx: SaveContext & { doc: Doc }) {
  const { config, doc } = ctx;
  const id = String(doc._id);

  switch (config.key) {
    case "events": {
      if (doc.isFeatured) {
        await Event.updateMany({ _id: { $ne: id }, isFeatured: true }, { isFeatured: false });
      }
      break;
    }

    case "jobs": {
      // keep desk <-> job links consistent
      await EmployerDesk.updateMany({ jobs: id, _id: { $ne: doc.desk ?? null } }, { $pull: { jobs: id } });
      if (doc.desk) {
        const update: Record<string, unknown> = { $addToSet: { jobs: id } };
        if (doc.company) (update.$addToSet as Record<string, unknown>).companies = doc.company;
        await EmployerDesk.updateOne({ _id: doc.desk }, update);
      }
      await recomputeEventCounts(doc.event);
      if (ctx.before?.event && String(ctx.before.event) !== String(doc.event)) {
        await recomputeEventCounts(ctx.before.event);
      }
      await recomputeCompany(doc.company);
      break;
    }

    case "desks": {
      const jobs = ((doc.jobs as unknown[]) || []).map(String);
      await Job.updateMany(
        { desk: id, _id: { $nin: jobs } },
        { $unset: { desk: 1, deskNumber: 1 } }
      );
      if (jobs.length) {
        await Job.updateMany(
          { _id: { $in: jobs } },
          { $set: { desk: id, deskNumber: doc.deskNumber, event: doc.event } }
        );
      }
      await recomputeEventCounts(doc.event);
      break;
    }

    case "applications": {
      if (ctx.mode === "update") {
        const newStatus = ctx.omitted.status as ApplicationStatus | undefined;
        const interviewAt = ctx.omitted.interviewAt as Date | null | undefined;
        const prevStatus = ctx.before?.status as ApplicationStatus | undefined;
        const statusChanged = Boolean(newStatus && newStatus !== prevStatus);
        const prevTime = ctx.before?.interviewAt ? new Date(String(ctx.before.interviewAt)).getTime() : null;
        const newTime = interviewAt ? interviewAt.getTime() : null;
        const interviewChanged = interviewAt !== undefined && prevTime !== newTime;
        if (statusChanged || interviewChanged) {
          await updateApplicationStatus({
            applicationId: id,
            status: newStatus || prevStatus || "submitted",
            adminId: ctx.adminId,
            interviewAt,
            // an interview time change alone still notifies the candidate
            silent: false,
          });
        }
      }
      break;
    }

    case "companies": {
      await recomputeCompany(id);
      break;
    }
  }
}

/* ─────────────── delete guards / after delete ─────────────── */

export async function beforeDelete(config: ResourceConfig, id: string): Promise<string | void> {
  await connectDB();
  switch (config.key) {
    case "companies": {
      const jobs = await Job.countDocuments({ company: id, isDeleted: { $ne: true } });
      if (jobs) return `This company has ${jobs} job(s). Remove or reassign them first, or archive the company instead.`;
      break;
    }
    case "events": {
      const regs = await EventRegistration.countDocuments({ event: id });
      if (regs) return `This event has ${regs} registration(s). Mark it as cancelled instead of deleting it.`;
      const [jobs, desks] = await Promise.all([
        Job.countDocuments({ event: id, isDeleted: { $ne: true } }),
        EmployerDesk.countDocuments({ event: id, isDeleted: { $ne: true } }),
      ]);
      if (jobs || desks) {
        return "This event is linked to jobs or employer desks. Remove those links before deleting it.";
      }
      break;
    }
    case "gallery": {
      const GalleryMedia = mongoose.model("GalleryMedia");
      const items = await GalleryMedia.countDocuments({ album: id });
      if (items) return "Delete the items in this album first.";
      break;
    }
  }
}

export async function afterDelete(config: ResourceConfig, id: string, before: Doc | null) {
  switch (config.key) {
    case "jobs":
      await EmployerDesk.updateMany({ jobs: id }, { $pull: { jobs: id } });
      await recomputeEventCounts(before?.event);
      await recomputeCompany(before?.company);
      break;
    case "desks":
      await Job.updateMany({ desk: id }, { $unset: { desk: 1, deskNumber: 1 } });
      await recomputeEventCounts(before?.event);
      break;
  }
}

/* ─────────────── row actions ─────────────── */

async function setStatus(config: ResourceConfig, id: string, values: Doc): Promise<ActionState> {
  await getModel(config).updateOne({ _id: id }, { $set: values });
  return { ok: true };
}

export async function runRowAction(
  config: ResourceConfig,
  id: string,
  action: string,
  adminId: string
): Promise<ActionState> {
  await connectDB();

  switch (`${config.key}:${action}`) {
    case "events:publish": {
      const result = await Event.updateOne(
        { _id: id, isDeleted: { $ne: true } },
        { $set: { status: "published", publishedAt: new Date() } }
      );
      return result.matchedCount
        ? { ok: true, message: "Event published" }
        : { ok: false, error: "Event not found." };
    }
    case "events:unpublish": {
      const result = await Event.updateOne(
        { _id: id, isDeleted: { $ne: true } },
        { $set: { status: "draft" } }
      );
      return result.matchedCount
        ? { ok: true, message: "Event unpublished" }
        : { ok: false, error: "Event not found." };
    }
    case "events:feature": {
      await Event.updateMany({ isFeatured: true }, { isFeatured: false });
      await Event.updateOne({ _id: id }, { isFeatured: true });
      return { ok: true, message: "Event set as the featured event" };
    }
    case "events:complete":
      return { ...(await setStatus(config, id, { status: "completed", registrationOpen: false })), message: "Event marked completed" };

    case "homepage:toggle": {
      const s = await HomepageSection.findById(id);
      if (!s) return { ok: false, error: "Section not found" };
      s.isEnabled = !s.isEnabled;
      await s.save();
      return { ok: true, message: s.isEnabled ? "Section enabled" : "Section disabled" };
    }
    case "homepage:move_up":
    case "homepage:move_down": {
      const list = await HomepageSection.find().sort({ displayOrder: 1, createdAt: 1 }).select("_id").lean<Doc[]>();
      const ids = list.map((s) => String(s._id));
      const i = ids.indexOf(id);
      const j = action === "move_up" ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= ids.length) return { ok: true };
      [ids[i], ids[j]] = [ids[j], ids[i]];
      await HomepageSection.bulkWrite(
        ids.map((sid, order) => ({ updateOne: { filter: { _id: sid }, update: { displayOrder: order } } }))
      );
      return { ok: true, message: "Order updated" };
    }

    case "candidates:archive":
      return { ...(await setStatus(config, id, { status: "archived" })), message: "Candidate archived" };
    case "candidates:restore":
      return { ...(await setStatus(config, id, { status: "active", isDeleted: false })), message: "Candidate restored" };
    case "candidates:erase": {
      await Candidate.updateOne(
        { _id: id },
        {
          $set: {
            fullName: "Deleted candidate",
            mobile: `deleted-${id}`,
            whatsapp: "",
            email: "",
            state: "",
            district: "",
            city: "",
            currentLocation: "",
            specialization: "",
            skills: [],
            preferredJobRole: "",
            preferredJobLocation: "",
            internalNotes: "",
            status: "deleted_request",
            isDeleted: true,
            deletedAt: new Date(),
          },
          $unset: { dateOfBirth: 1, expectedSalary: 1, resumeAsset: 1 },
        }
      );
      return { ok: true, message: "Personal data erased" };
    }

    case "applications:shortlist":
    case "applications:select":
    case "applications:reject":
    case "applications:joined": {
      const map: Record<string, ApplicationStatus> = {
        shortlist: "shortlisted",
        select: "selected",
        reject: "rejected",
        joined: "joined",
      };
      await updateApplicationStatus({ applicationId: id, status: map[action], adminId });
      return { ok: true, message: `Application ${map[action].replace("_", " ")}` };
    }

    case "employers:approve":
    case "employers:reject": {
      const request = await EmployerRequest.findById(id);
      if (!request) return { ok: false, error: "Request not found" };
      const decision = action === "approve" ? "approved" : "rejected";
      request.status = decision;
      await request.save();
      await emailEmployerDecision(request, decision);
      return { ok: true, message: `Request ${decision}` };
    }
    case "employers:convert": {
      const request = await EmployerRequest.findById(id);
      if (!request) return { ok: false, error: "Request not found" };
      if (request.status === "converted") return { ok: false, error: "Already converted" };
      const slug = await uniqueSlug(resourcesLookup("companies"), request.companyName);
      const company = await Company.create({
        name: { en: request.companyName, hi: request.companyName },
        slug,
        industry: request.industry,
        website: request.website,
        address: { en: request.officeAddress, hi: request.officeAddress },
        hrContact: {
          name: request.contactPerson,
          designation: request.designation,
          email: request.email,
          phone: request.phone,
        },
        status: "draft",
        verificationStatus: "pending",
      });
      const jobTitle = `Opening at ${request.companyName}`;
      const jobSlug = await uniqueSlug(resourcesLookup("jobs"), jobTitle);
      await Job.create({
        title: { en: jobTitle, hi: jobTitle },
        slug: jobSlug,
        company: company._id,
        description: { en: request.hiringRequirements, hi: request.hiringRequirements },
        vacancies: request.vacancies || 1,
        workLocation: { en: request.workLocation, hi: request.workLocation },
        qualifications: String(request.requiredQualifications || "")
          .split(/[,\n]/)
          .map((q: string) => q.trim())
          .filter(Boolean),
        status: "draft",
      });
      request.status = "converted";
      request.convertedCompany = company._id;
      await request.save();
      return { ok: true, message: "Company profile and draft job created" };
    }

    case "registrations:confirm":
      return { ...(await setStatus(config, id, { status: "confirmed" })), message: "Registration confirmed" };
    case "registrations:check_in":
      return { ...(await setStatus(config, id, { status: "checked_in", checkedInAt: new Date() })), message: "Checked in" };
    case "registrations:attended":
      return { ...(await setStatus(config, id, { status: "attended" })), message: "Marked attended" };

    case "enquiries:resolve":
      return { ...(await setStatus(config, id, { status: "resolved", isRead: true })), message: "Enquiry resolved" };
  }
  return { ok: false, error: "Unknown action" };
}

function resourcesLookup(key: string) {
  return resources[key];
}
