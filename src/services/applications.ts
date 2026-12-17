import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { generateRegistrationId } from "@/lib/ids";
import { Candidate, Event, EventRegistration, Job, JobApplication, Placement } from "@/models";
import { createNotification } from "@/services/activity";
import {
  emailApplicationReceived,
  emailApplicationStatus,
  emailEventRegistration,
} from "@/services/emails";
import type { ApplicationStatus } from "@/types";

type Localized = { en?: string; hi?: string } | undefined;
const title = (v: Localized) => v?.en || v?.hi || "";

export async function applyToJob(input: {
  candidateId: string;
  jobId?: string;
  jobSlug?: string;
}) {
  await connectDB();
  const job = input.jobId
    ? await Job.findById(input.jobId).populate("company", "name")
    : await Job.findOne({ slug: input.jobSlug }).populate("company", "name");

  if (!job || job.status !== "published" || job.isDeleted) {
    throw new Error("This job is not available");
  }
  if (job.hiringStatus !== "open") {
    throw new Error("Hiring for this job is not open right now");
  }
  if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
    throw new Error("The application deadline for this job has passed");
  }

  const candidate = await Candidate.findById(input.candidateId);
  if (!candidate || candidate.isDeleted || candidate.status !== "active") {
    throw new Error("Candidate not found");
  }

  const existingApplication = await JobApplication.findOne({
    candidate: candidate._id,
    job: job._id,
  }).select("_id applicationId").lean();
  if (existingApplication) {
    return {
      id: String(existingApplication._id),
      applicationId: String(existingApplication.applicationId || `APP-${String(existingApplication._id).slice(-8).toUpperCase()}`),
      jobTitle: title(job.title),
      existing: true,
    };
  }

  let application;
  try {
    application = await JobApplication.create({
      applicationId: generateRegistrationId("APP"),
      candidate: candidate._id,
      job: job._id,
      company: job.company?._id ?? job.company,
      event: job.event,
      status: "pending",
      timeline: [{ status: "pending", note: "Application submitted", at: new Date() }],
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      const existing = await JobApplication.findOne({
        candidate: candidate._id,
        job: job._id,
      }).select("_id applicationId").lean();
      if (existing) {
        return {
          id: String(existing._id),
          applicationId: String(existing.applicationId || `APP-${String(existing._id).slice(-8).toUpperCase()}`),
          jobTitle: title(job.title),
          existing: true,
        };
      }
    }
    throw error;
  }

  const jobTitle = title(job.title);
  try {
    await createNotification({
      title: "New job application",
      message: `${candidate.fullName} applied for ${jobTitle}`,
      href: "/admin/applications",
      type: "application",
    });
  } catch (notificationError) {
    console.error("Job application saved, but notification failed:", notificationError);
  }
  try {
    await emailApplicationReceived({
      candidate: {
        fullName: candidate.fullName,
        email: candidate.email,
        registrationId: candidate.registrationId,
      },
      jobTitle,
      companyName: title(job.company?.name),
    });
  } catch (emailError) {
    console.error("Job application saved, but email notification failed:", emailError);
  }

  return {
    id: String(application._id),
    applicationId: String(application.applicationId),
    jobTitle,
    existing: false,
  };
}

export async function registerForEvent(input: { candidateId: string; eventId: string }) {
  await connectDB();
  const event = await Event.findById(input.eventId);
  if (!event || event.isDeleted || !["published", "upcoming", "ongoing"].includes(event.status)) {
    throw new Error("Event is not available");
  }
  if (!event.registrationOpen) throw new Error("Registration for this event is closed");
  if (event.registrationClosesAt && new Date(event.registrationClosesAt) < new Date()) {
    throw new Error("Registration for this event has closed");
  }
  const candidate = await Candidate.findById(input.candidateId);
  if (!candidate || candidate.isDeleted) throw new Error("Candidate not found");

  if (event.capacity) {
    const count = await EventRegistration.countDocuments({
      event: event._id,
      status: { $ne: "cancelled" },
    });
    if (count >= event.capacity) throw new Error("This event is full");
  }

  const existing = await EventRegistration.findOne({ event: event._id, candidate: candidate._id });
  if (existing) {
    return { registrationId: existing.registrationId as string, existing: true };
  }

  let registration;
  for (let i = 0; i < 4 && !registration; i++) {
    try {
      registration = await EventRegistration.create({
        registrationId: generateRegistrationId("EVT"),
        event: event._id,
        candidate: candidate._id,
        status: "registered",
      });
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      const dup = await EventRegistration.findOne({ event: event._id, candidate: candidate._id });
      if (dup) return { registrationId: dup.registrationId as string, existing: true };
      if (i === 3) throw error;
    }
  }
  if (!registration) throw new Error("Could not register for event");

  await createNotification({
    title: "New event registration",
    message: `${candidate.fullName} registered for ${title(event.title)}`,
    href: "/admin/registrations",
    type: "registration",
  });
  await emailEventRegistration({
    candidate: { fullName: candidate.fullName, email: candidate.email },
    eventTitle: title(event.title),
    registrationId: registration.registrationId,
  });
  return { registrationId: registration.registrationId as string, existing: false };
}

/** Changes an application status, appends to the timeline, sends email and records placement. */
export async function updateApplicationStatus(input: {
  applicationId: string;
  status: ApplicationStatus;
  note?: string;
  adminId?: string;
  interviewAt?: Date | null;
  silent?: boolean;
}) {
  await connectDB();
  const application = await JobApplication.findById(input.applicationId)
    .populate("candidate", "fullName email registrationId")
    .populate("job", "title");
  if (!application) throw new Error("Application not found");

  const changed = application.status !== input.status;
  application.status = input.status;
  if (input.interviewAt !== undefined) application.interviewAt = input.interviewAt || undefined;
  if (changed) {
    const now = new Date();
    const adminId =
      input.adminId && mongoose.isValidObjectId(input.adminId)
        ? new mongoose.Types.ObjectId(input.adminId)
        : undefined;
    if (input.status === "approved") {
      application.approvedAt = now;
      application.approvedBy = adminId;
    }
    if (input.status === "rejected") {
      application.rejectedAt = now;
      application.rejectedBy = adminId;
      application.rejectionReason = input.note || "";
    }
    application.timeline = [
      ...(application.timeline || []),
      { status: input.status, note: input.note || "", at: now, by: adminId },
    ];
  }
  await application.save();

  if (changed && !input.silent) {
    try {
      await emailApplicationStatus({
        candidate: application.candidate,
        jobTitle: title(application.job?.title),
        status: input.status,
        interviewAt: application.interviewAt,
        note: input.note,
      });
    } catch (error) {
      console.error("Application status saved, but email notification failed:", error);
    }
  }

  if (changed && input.status === "joined") {
    await Placement.findOneAndUpdate(
      { candidate: application.candidate._id, job: application.job._id },
      {
        candidate: application.candidate._id,
        job: application.job._id,
        company: application.company,
        joinedAt: new Date(),
      },
      { upsert: true }
    );
  }
  return application;
}
