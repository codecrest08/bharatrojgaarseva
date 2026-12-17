"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin/auth";
import { connectDB } from "@/lib/db/mongoose";
import { getResource, type ResourceConfig } from "@/lib/admin/resources";
import { getDocument, getModel, toPlain } from "@/lib/admin/query";
import { nest, parseResourceForm } from "@/lib/admin/parse-form";
import {
  afterDelete,
  afterSave,
  beforeDelete,
  beforeSave,
  omittedOnUpdate,
  runRowAction,
  uniqueSlug,
} from "@/lib/admin/hooks";
import { getPath, isObjectId, type ActionState } from "@/lib/admin/resource-utils";
import { logActivity } from "@/services/activity";
import { getClientIp } from "@/lib/request";
import { slugify } from "@/lib/utils";
import { deleteMedia } from "@/lib/storage/storage-service";

type Doc = Record<string, unknown>;

function describeError(
  error: unknown,
  config: ResourceConfig,
  operation = "save"
): ActionState {
  const e = error as {
    name?: string;
    code?: number;
    keyPattern?: Record<string, unknown>;
    errors?: Record<string, { message?: string }>;
    message?: string;
  };
  const message = e?.message || (typeof error === "string" ? error : "Unknown error");
  if (e?.message === "Forbidden" || e?.message === "Unauthorized") {
    return { ok: false, error: "You do not have permission to do that." };
  }
  if (e?.code === 11000) {
    const key = Object.keys(e.keyPattern || {}).join(", ") || "value";
    return { ok: false, error: `A ${config.singular.toLowerCase()} with this ${key} already exists.` };
  }
  if (e?.name === "ValidationError" && e.errors) {
    const fieldErrors: Record<string, string> = {};
    for (const [path, err] of Object.entries(e.errors)) fieldErrors[path] = err.message || "Invalid value";
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
  }
  if (e?.name === "CastError") return { ok: false, error: "One of the values has an invalid format." };

  const safeMessage = message
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[MongoDB URI redacted]")
    .slice(0, 500);
  console.error("Admin resource operation failed", {
    resource: config.key,
    operation,
    errorName: e?.name || "UnknownError",
    errorCode: e?.code,
    message: safeMessage,
  });

  if (/MongoParseError|invalid connection string|URI malformed/i.test(message)) {
    return { ok: false, error: "The server's MONGODB_URI is invalid. Check the production database configuration." };
  }
  if (/MONGODB_URI is not configured/i.test(message)) {
    return { ok: false, error: "The server is missing its MONGODB_URI configuration." };
  }
  if (e?.code === 18 || /authentication failed/i.test(message)) {
    return { ok: false, error: "The database rejected its credentials. Check the production MONGODB_URI." };
  }
  if (e?.code === 13 || /not authorized|insufficient privileges/i.test(message)) {
    return { ok: false, error: "The database account does not have permission to write this record." };
  }
  if (
    /MongoServerSelectionError|MongoNetworkError|MongoNetworkTimeoutError|MongoNotConnectedError|MongooseServerSelectionError|ECONNREFUSED|ECONNRESET|ENOTFOUND|EHOSTUNREACH|EAI_AGAIN|ETIMEDOUT|buffering timed out|could not connect/i.test(
      `${e?.name || ""} ${message}`
    )
  ) {
    return {
      ok: false,
      error: "The server could not connect to MongoDB. Check MONGODB_URI and the database network allowlist.",
    };
  }

  return {
    ok: false,
    error: `Could not complete the ${config.singular.toLowerCase()} operation. Diagnostic details were logged on the server.`,
  };
}

function touchPublic() {
  revalidatePath("/", "layout");
}

export async function saveResource(
  key: string,
  id: string | null,
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const config = getResource(key);
  if (!config) return { ok: false, error: "Unknown resource" };
  const mode = id ? "update" : "create";

  try {
    const session = await requireAdminAction(config.module, mode === "create" ? "create" : "edit");
    if (mode === "create" && config.canCreate === false) return { ok: false, error: "Creating is not allowed here." };
    if (config.key === "jobs" && mode === "create") {
      await requireAdminAction(config.module, "publish");
    }
    await connectDB();
    const model = getModel(config);

    if (id && !isObjectId(id)) return { ok: false, error: "Invalid record" };
    const before = id ? await getDocument(config, id) : null;
    if (id && !before) return { ok: false, error: "Record not found" };

    const parsed = parseResourceForm(config, formData, mode);
    if (Object.keys(parsed.errors).length) {
      return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.errors };
    }
    const flat = parsed.flat;

    if (config.key === "events") {
      if (mode === "create") {
        const location = String(flat["venue.address.en"] || "").trim();
        if (!String(flat["title.en"] || "").trim()) {
          flat["title.en"] = `Employment event - ${location}`;
        }
        if (!String(flat["title.hi"] || "").trim()) {
          flat["title.hi"] = String(flat["title.en"] || `रोजगार कार्यक्रम - ${location}`);
        }
      }
      const eventStatus = String(formData.get("eventStatus") || "");
      if (eventStatus !== "draft" && eventStatus !== "published") {
        return { ok: false, error: "Choose whether to save this event as a draft or publish it." };
      }
      flat.status = eventStatus;
      if (eventStatus === "published" && before?.status !== "published") {
        flat.publishedAt = new Date();
      }
    }

    // publishing requires the publish permission
    if (config.key === "events" && config.statusField) {
      const next = flat[config.statusField];
      const prev = before ? before[config.statusField] : undefined;
      const publicStatuses = new Set(["published", "upcoming", "ongoing"]);
      if (publicStatuses.has(String(next)) !== publicStatuses.has(String(prev))) {
        await requireAdminAction(config.module, "publish");
      }
    } else if (config.statusField && config.statusValues?.published) {
      const next = flat[config.statusField];
      const prev = before ? before[config.statusField] : undefined;
      if (next === config.statusValues.published && prev !== next) {
        await requireAdminAction(config.module, "publish");
      }
    }

    // fields handled by a service rather than the generic writer
    const omitted: Record<string, unknown> = {};
    if (mode === "update") {
      for (const name of omittedOnUpdate(config)) {
        if (name in flat) {
          omitted[name] = flat[name];
          delete flat[name];
        }
      }
    }

    // slug handling
    if (config.slugFrom) {
      const provided = typeof flat.slug === "string" ? slugify(flat.slug) : "";
      if (mode === "create") {
        const source = provided || String(getPath(nest(flat), config.slugFrom) || "") || String(getPath(nest(flat), config.slugFrom.replace(".en", ".hi")) || "");
        flat.slug = await uniqueSlug(config, source);
      } else if (provided) {
        const clash = await model.exists({ slug: provided, _id: { $ne: id } });
        if (clash) return { ok: false, error: "Validation failed", fieldErrors: { slug: "This slug is already used." } };
        flat.slug = provided;
      } else {
        delete flat.slug;
      }
    }

    const ctx = { config, mode, id: id || undefined, flat, omitted, before, adminId: session.user.id } as const;
    const hookError = await beforeSave({ ...ctx });
    if (hookError) return { ok: false, error: hookError };

    let saved: Doc;
    if (mode === "create") {
      const created = await model.create(nest(flat));
      saved = toPlain(created.toObject()) as Doc;
    } else {
      const doc = await model.findById(id);
      if (!doc) return { ok: false, error: "Record not found" };
      for (const [path, value] of Object.entries(flat)) doc.set(path, value);
      await doc.save();
      saved = toPlain(doc.toObject()) as Doc;
    }

    await afterSave({ ...ctx, doc: saved });

    await logActivity({
      adminId: session.user.id,
      action: mode === "create" ? "create" : "update",
      module: config.key,
      entityId: String(saved._id),
      ip: await getClientIp(),
    });
    touchPublic();
    revalidatePath(`/admin/${config.key}`);
    return { ok: true, message: `${config.singular} ${mode === "create" ? "created" : "saved"}` };
  } catch (error) {
    return describeError(error, config, mode);
  }
}

export async function deleteResource(key: string, id: string): Promise<ActionState> {
  const config = getResource(key);
  if (!config || config.canDelete === false) return { ok: false, error: "Not allowed" };
  try {
    const session = await requireAdminAction(config.module, "delete");
    if (!isObjectId(id)) return { ok: false, error: "Invalid record" };
    await connectDB();
    const before = await getDocument(config, id);
    if (!before) return { ok: false, error: "Record not found" };
    const blocked = await beforeDelete(config, id);
    if (blocked) return { ok: false, error: blocked };
    const model = getModel(config);
    const eventImageAsset = config.key === "events" ? String(before.bannerAsset || "") : "";
    if (config.key === "events") {
      await model.deleteOne({ _id: id });
    } else if (config.softDelete) {
      await model.updateOne({ _id: id }, { $set: { isDeleted: true, deletedAt: new Date() } });
    } else {
      await model.deleteOne({ _id: id });
    }
    await afterDelete(config, id, before);
    let imageCleanupNote = "";
    if (eventImageAsset && isObjectId(eventImageAsset)) {
      try {
        await deleteMedia(eventImageAsset);
      } catch (cleanupError) {
        if (cleanupError instanceof Error && cleanupError.message.startsWith("This file is used in ")) {
          imageCleanupNote = " The image was kept because it is still referenced elsewhere.";
        } else {
          console.error("Event deleted, but image cleanup failed:", cleanupError);
          imageCleanupNote = " The event was deleted, but its image could not be removed; review the media library.";
        }
      }
    }
    await logActivity({
      adminId: session.user.id,
      action: "delete",
      module: config.key,
      entityId: id,
      ip: await getClientIp(),
    });
    touchPublic();
    return { ok: true, message: `${config.singular} deleted.${imageCleanupNote}` };
  } catch (error) {
    return describeError(error, config, "delete");
  }
}

export async function duplicateResource(key: string, id: string): Promise<ActionState> {
  const config = getResource(key);
  if (!config || !config.canDuplicate) return { ok: false, error: "Not allowed" };
  try {
    const session = await requireAdminAction(config.module, "create");
    await connectDB();
    const source = await getDocument(config, id);
    if (!source) return { ok: false, error: "Record not found" };
    const copy: Doc = { ...source };
    delete copy._id;
    delete copy.__v;
    delete copy.createdAt;
    delete copy.updatedAt;
    delete copy.isDeleted;
    delete copy.deletedAt;
    if (copy.title && typeof copy.title === "object") {
      const t = copy.title as { en?: string; hi?: string };
      copy.title = { en: `${t.en || ""} (Copy)`.trim(), hi: t.hi ? `${t.hi} (कॉपी)` : "" };
    }
    if (config.slugFrom) {
      copy.slug = await uniqueSlug(config, `${String(source.slug || "item")}-copy`);
    }
    if (config.statusField && config.statusValues?.draft) copy[config.statusField] = config.statusValues.draft;
    if ("isActive" in copy && !config.statusField) copy.isActive = false;
    if ("isFeatured" in copy) copy.isFeatured = false;
    const created = await getModel(config).create(copy);
    await logActivity({
      adminId: session.user.id,
      action: "duplicate",
      module: config.key,
      entityId: String(created._id),
    });
    touchPublic();
    return { ok: true, message: `${config.singular} duplicated as a draft` };
  } catch (error) {
    return describeError(error, config, "duplicate");
  }
}

export async function rowAction(key: string, id: string, action: string): Promise<ActionState> {
  const config = getResource(key);
  const def = config?.rowActions?.find((a) => a.id === action);
  if (!config || !def) return { ok: false, error: "Unknown action" };
  try {
    const session = await requireAdminAction(config.module, def.permission);
    if (!isObjectId(id)) return { ok: false, error: "Invalid record" };
    const result = await runRowAction(config, id, action, session.user.id);
    if (result.ok) {
      await logActivity({
        adminId: session.user.id,
        action: `action:${action}`,
        module: config.key,
        entityId: id,
        ip: await getClientIp(),
      });
      touchPublic();
    }
    return result;
  } catch (error) {
    return describeError(error, config, `row action: ${action}`);
  }
}

export type BulkAction = "delete" | "publish" | "unpublish" | "enable" | "disable";

export async function bulkAction(key: string, action: BulkAction, ids: string[]): Promise<ActionState> {
  const config = getResource(key);
  if (!config) return { ok: false, error: "Unknown resource" };
  const valid = ids.filter(isObjectId).slice(0, 200);
  if (!valid.length) return { ok: false, error: "Nothing selected" };
  try {
    await connectDB();
    const model = getModel(config);
    let session;
    let done = 0;

    if (action === "delete") {
      if (config.canDelete === false) return { ok: false, error: "Not allowed" };
      session = await requireAdminAction(config.module, "delete");
      const skipped: string[] = [];
      const cleanupWarnings = new Set<string>();
      for (const id of valid) {
        const before = await getDocument(config, id);
        if (!before) continue;
        const blocked = await beforeDelete(config, id);
        if (blocked) {
          skipped.push(blocked);
          continue;
        }
        if (config.key === "events") {
          await model.deleteOne({ _id: id });
        } else if (config.softDelete) {
          await model.updateOne({ _id: id }, { $set: { isDeleted: true, deletedAt: new Date() } });
        } else {
          await model.deleteOne({ _id: id });
        }
        if (config.key === "events" && before.bannerAsset && isObjectId(String(before.bannerAsset))) {
          try {
            await deleteMedia(String(before.bannerAsset));
          } catch (cleanupError) {
            if (cleanupError instanceof Error && cleanupError.message.startsWith("This file is used in ")) {
              cleanupWarnings.add("Shared images were kept.");
            } else {
              console.error("Event deleted, but image cleanup failed:", cleanupError);
              cleanupWarnings.add("An event image could not be removed; review the media library.");
            }
          }
        }
        await afterDelete(config, id, before);
        done++;
      }
      await logActivity({ adminId: session.user.id, action: "bulk_delete", module: config.key, meta: { count: done } });
      touchPublic();
      return {
        ok: done > 0,
        message: `${done} deleted${skipped.length ? `, ${skipped.length} skipped (in use)` : ""}${cleanupWarnings.size ? ` ${[...cleanupWarnings].join(" ")}` : ""}`,
        error: done === 0 ? skipped[0] : undefined,
      };
    }

    if (action === "publish" || action === "unpublish") {
      if (!config.statusField || !config.statusValues) return { ok: false, error: "Not supported" };
      session = await requireAdminAction(config.module, "publish");
      const value = action === "publish" ? config.statusValues.published : config.statusValues.draft;
      if (!value) return { ok: false, error: "Not supported" };
      const updates: Record<string, unknown> = { [config.statusField]: value };
      if (config.key === "events" && action === "publish") {
        updates.publishedAt = new Date();
      }
      const res = await model.updateMany({ _id: { $in: valid } }, { $set: updates });
      done = res.modifiedCount;
    } else {
      const flag = ["isActive", "isVisible", "isEnabled"].find((f) => model.schema.path(f));
      if (!flag) return { ok: false, error: "Not supported" };
      session = await requireAdminAction(config.module, "edit");
      const filter: Record<string, unknown> = { _id: { $in: valid } };
      // testimonials can only be shown once consent has been recorded
      if (config.key === "testimonials" && action === "enable") filter.consentRecorded = true;
      const res = await model.updateMany(filter, { $set: { [flag]: action === "enable" } });
      done = res.modifiedCount;
    }
    await logActivity({ adminId: session.user.id, action: `bulk_${action}`, module: config.key, meta: { count: done } });
    touchPublic();
    return { ok: true, message: `${done} updated` };
  } catch (error) {
    return describeError(error, config, `bulk action: ${action}`);
  }
}
