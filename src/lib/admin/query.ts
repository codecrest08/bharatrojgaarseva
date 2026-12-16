import "server-only";

import mongoose from "mongoose";
import "@/models";
import type { AnyModel } from "@/models/shared";
import { connectDB } from "@/lib/db/mongoose";
import type { ResourceConfig } from "./resources";
import { escapeRegex, isObjectId } from "./resource-utils";

export function getModel(config: ResourceConfig): AnyModel {
  return mongoose.model(config.model) as AnyModel;
}

export type ListParams = {
  q: string;
  page: number;
  pageSize: number;
  sort?: string;
  dir: 1 | -1;
  filters: Record<string, string>;
};

type SearchParams = Record<string, string | string[] | undefined>;

const REF_PARAMS = ["event", "job", "candidate", "company", "desk", "album", "program"];

function first(v: string | string[] | undefined): string {
  return Array.isArray(v) ? v[0] || "" : v || "";
}

export function parseListParams(sp: SearchParams, config: ResourceConfig): ListParams {
  const page = Math.max(1, Number.parseInt(first(sp.page), 10) || 1);
  const rawSize = Number.parseInt(first(sp.pageSize), 10) || 20;
  const pageSize = [10, 20, 50, 100].includes(rawSize) ? rawSize : 20;
  const filters: Record<string, string> = {};
  for (const f of config.filters || []) {
    const value = first(sp[f.name]);
    if (value && f.options.some((o) => o.value === value)) filters[f.name] = value;
  }
  for (const name of REF_PARAMS) {
    const value = first(sp[name]);
    if (value && isObjectId(value)) filters[name] = value;
  }
  const sortable = new Set([...config.columns.map((c) => c.path), "createdAt", "updatedAt"]);
  const sortRaw = first(sp.sort);
  return {
    q: first(sp.q).trim().slice(0, 100),
    page,
    pageSize,
    sort: sortable.has(sortRaw) ? sortRaw : undefined,
    dir: first(sp.dir) === "asc" ? 1 : first(sp.dir) === "desc" ? -1 : config.defaultSort?.dir ?? -1,
    filters,
  };
}

export function buildFilter(config: ResourceConfig, params: ListParams, model: AnyModel) {
  const filter: Record<string, unknown> = { ...(config.baseFilter || {}) };
  if (config.softDelete) filter.isDeleted = { $ne: true };

  for (const [name, value] of Object.entries(params.filters)) {
    const isRef = REF_PARAMS.includes(name) && isObjectId(value);
    if (isRef) {
      if (model.schema.path(name)) filter[name] = value;
      else if (name === "event" && model.schema.path("selectedEvent")) filter.selectedEvent = value;
      continue;
    }
    if (value === "true" || value === "false") filter[name] = value === "true";
    else filter[name] = value;
  }

  if (params.q) {
    const rx = new RegExp(escapeRegex(params.q), "i");
    const or = config.searchFields.map((f) => ({ [f]: rx }));
    if (isObjectId(params.q)) or.push({ _id: params.q } as never);
    filter.$or = or;
  }
  return filter;
}

function selectFor(config: ResourceConfig) {
  const paths = new Set<string>(["_id", "slug", "event", "createdAt", "updatedAt"]);
  for (const c of config.columns) paths.add(c.path);
  if (config.statusField) paths.add(config.statusField);
  for (const l of config.extraLinks || []) {
    for (const m of l.hrefPattern.matchAll(/\{(\w+)\}/g)) if (m[1] !== "id") paths.add(m[1]);
  }
  return [...paths].join(" ");
}

export function toPlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export async function listResource(
  config: ResourceConfig,
  params: ListParams,
  opts: { all?: boolean; fullDocs?: boolean } = {}
) {
  await connectDB();
  const model = getModel(config);
  const filter = buildFilter(config, params, model);
  const sortField = params.sort || config.defaultSort?.field || "createdAt";
  const dir = params.sort ? params.dir : config.defaultSort?.dir ?? params.dir;

  let query = model.find(filter).sort({ [sortField]: dir, _id: -1 });
  if (!opts.fullDocs) query = query.select(selectFor(config));
  for (const p of config.populate || []) query = query.populate(p.path, p.select);

  if (!opts.all) {
    query = query.skip((params.page - 1) * params.pageSize).limit(params.pageSize);
  } else {
    query = query.limit(10000);
  }
  const [rows, total] = await Promise.all([query.lean(), model.countDocuments(filter)]);
  return { rows: toPlain(rows) as Record<string, unknown>[], total };
}

export async function getDocument(config: ResourceConfig, id: string) {
  if (!isObjectId(id)) return null;
  await connectDB();
  const model = getModel(config);
  const filter: Record<string, unknown> = { _id: id };
  if (config.softDelete) filter.isDeleted = { $ne: true };
  const doc = await model.findOne(filter).lean();
  return doc ? (toPlain(doc) as Record<string, unknown>) : null;
}

/** Options for ref / multiref fields. */
export async function loadRefOptions(refKey: string, resources: Record<string, ResourceConfig>) {
  const target = resources[refKey];
  if (!target) return [];
  await connectDB();
  const model = getModel(target);
  const filter: Record<string, unknown> = {};
  if (target.softDelete) filter.isDeleted = { $ne: true };
  const rows = await model
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(500)
    .select(`${target.titlePath} registrationId`)
    .lean();
  return (toPlain(rows) as Record<string, unknown>[]).map((row) => {
    const t = row[target.titlePath.split(".")[0]] as unknown;
    let label = "";
    if (t && typeof t === "object") {
      const o = t as { en?: string; hi?: string };
      label = o.en || o.hi || "";
    } else label = t ? String(t) : "";
    if (target.key === "candidates" && row.registrationId) label = `${label} (${row.registrationId})`;
    if (target.key === "desks") label = `Desk ${label}`;
    return { value: String(row._id), label: label || String(row._id) };
  });
}
