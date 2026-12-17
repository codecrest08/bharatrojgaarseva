import type { FieldDef, ResourceConfig } from "./resources";

/** Client-safe helpers shared between server actions, pages and components. */

export function getPath(obj: unknown, path: string): unknown {
  if (obj == null) return undefined;
  let cur: unknown = obj;
  for (const part of path.split(".")) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

export function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const parts = path.split(".");
  let cur: Record<string, unknown> = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    if (typeof cur[key] !== "object" || cur[key] === null) cur[key] = {};
    cur = cur[key] as Record<string, unknown>;
  }
  cur[parts[parts.length - 1]] = value;
}

export function allFields(config: ResourceConfig): FieldDef[] {
  return config.groups.flatMap((g) => g.fields);
}

export function isObjectId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
}

function idOf(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const v = value as { _id?: unknown; toString?: () => string };
    if (v._id) return String(v._id);
    if (typeof v.toString === "function") return v.toString();
  }
  return "";
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** All admin date/time inputs are interpreted in India Standard Time (UTC+05:30). */
const IST_OFFSET_MIN = 330;

function toInputDate(value: unknown, withTime: boolean): string {
  if (!value) return "";
  const src = new Date(value as string | number | Date);
  if (Number.isNaN(src.getTime())) return "";
  const d = new Date(src.getTime() + IST_OFFSET_MIN * 60_000);
  const date = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  return withTime ? `${date}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` : date;
}

export function parseInputDate(value: string): Date | null {
  if (!value) return null;
  const withTime = value.includes("T");
  const d = new Date(withTime ? `${value}:00+05:30` : `${value}T00:00:00+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Convert a document (plain/lean object) to the string values used by the form.
 * Returned values are always serializable.
 */
export function documentToFormValues(
  config: ResourceConfig,
  doc: Record<string, unknown> | null
): Record<string, string | string[] | boolean> {
  const values: Record<string, string | string[] | boolean> = {};
  for (const field of allFields(config)) {
    const raw = doc ? getPath(doc, field.name) : undefined;
    switch (field.type) {
      case "checkbox":
        values[field.name] = doc ? Boolean(raw) : field.name === "isActive" || field.name === "isVisible" || field.name === "isEnabled" || field.name === "registrationOpen";
        break;
      case "number":
        values[field.name] = raw === undefined || raw === null ? "" : String(raw);
        break;
      case "date":
        values[field.name] = toInputDate(raw, false);
        break;
      case "datetime":
        values[field.name] = toInputDate(raw, true);
        break;
      case "tags":
        values[field.name] = Array.isArray(raw) ? (raw as unknown[]).join(", ") : "";
        break;
      case "lines": {
        const cols = field.columns || [];
        values[field.name] = Array.isArray(raw)
          ? (raw as Record<string, unknown>[])
              .map((row) => cols.map((c) => String(getPath(row, c) ?? "")).join(" | "))
              .join("\n")
          : "";
        break;
      }
      case "json":
        values[field.name] = raw === undefined || raw === null ? "{}" : JSON.stringify(raw, null, 2);
        break;
      case "ref":
        values[field.name] = idOf(raw);
        break;
      case "multiref":
        values[field.name] = Array.isArray(raw) ? (raw as unknown[]).map(idOf).filter(Boolean) : [];
        break;
      default:
        values[field.name] = raw === undefined || raw === null ? "" : String(raw);
    }
    if (field.assetPath) {
      values[field.assetPath] = doc ? idOf(getPath(doc, field.assetPath)) : "";
    }
  }
  return values;
}

/** Defaults for a brand new document (select -> first/default option). */
export function defaultFormValues(config: ResourceConfig) {
  const values = documentToFormValues(config, null);
  for (const field of allFields(config)) {
    if (field.type === "select" && field.options?.length && !values[field.name]) {
      values[field.name] = field.options[0].value;
    }
  }
  return values;
}

export type ActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  message?: string;
};

/** Escape a value for CSV / spreadsheet export and neutralize formula injection. */
export function safeCell(value: unknown): string | number | boolean {
  if (value === null || value === undefined) return "";
  if (typeof value === "number" || typeof value === "boolean") return value;
  let s = value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return s;
}

/** Escape regex metacharacters for safe use in `$regex` filters. */
export function escapeRegex(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
