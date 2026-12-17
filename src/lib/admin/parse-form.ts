import "server-only";

import { isSafeUrl, sanitizeHtml, stripControlChars } from "@/lib/sanitize";
import type { FieldDef, ResourceConfig } from "./resources";
import { allFields, isObjectId, parseInputDate, setPath } from "./resource-utils";

export type ParsedForm = {
  /** dotted-path -> value; `undefined` entries are skipped, `null` clears the value */
  flat: Record<string, unknown>;
  errors: Record<string, string>;
};

function text(formData: FormData, name: string) {
  const v = formData.get(name);
  return typeof v === "string" ? stripControlChars(v).trim() : "";
}

function parseField(field: FieldDef, formData: FormData, errors: Record<string, string>): unknown {
  const raw = text(formData, field.name);
  const fail = (msg: string) => {
    errors[field.name] = msg;
    return undefined;
  };

  switch (field.type) {
    case "checkbox":
      return formData.get(field.name) === "on" || formData.get(field.name) === "true";

    case "number": {
      if (raw === "") return field.required ? fail("Required") : null;
      const n = Number(raw);
      if (!Number.isFinite(n)) return fail("Must be a number");
      if (field.min !== undefined && n < field.min) return fail(`Must be at least ${field.min}`);
      return n;
    }

    case "date":
    case "datetime": {
      if (raw === "") return field.required ? fail("Required") : null;
      const d = parseInputDate(raw);
      return d ?? fail("Invalid date");
    }

    case "tags": {
      return raw
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 100);
    }

    case "lines": {
      const cols = field.columns || [];
      const rows: Record<string, unknown>[] = [];
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      for (const line of lines.slice(0, 50)) {
        const parts = line.split("|").map((p) => p.trim());
        const row: Record<string, unknown> = {};
        cols.forEach((c, i) => {
          const value = parts[i] ?? "";
          if (/href|url/i.test(c) && !isSafeUrl(value)) {
            errors[field.name] = `Unsafe link: ${value}`;
          }
          setPath(row, c, value);
        });
        rows.push(row);
      }
      return rows;
    }

    case "json": {
      if (!raw) return {};
      try {
        return JSON.parse(raw);
      } catch {
        return fail("Invalid JSON");
      }
    }

    case "ref": {
      if (!raw) return field.required ? fail("Required") : null;
      return isObjectId(raw) ? raw : fail("Invalid selection");
    }

    case "multiref": {
      const values = formData.getAll(field.name).map(String).filter(isObjectId);
      return [...new Set(values)];
    }

    case "select": {
      if (!raw) return field.required ? fail("Required") : undefined;
      if (field.options && !field.options.some((o) => o.value === raw)) {
        return fail("Invalid option");
      }
      return raw;
    }

    case "url":
    case "image": {
      if (!raw) return field.required ? fail("Required") : "";
      return isSafeUrl(raw) ? raw : fail("Enter a valid http(s) URL");
    }

    case "richtext": {
      const html = typeof formData.get(field.name) === "string" ? String(formData.get(field.name)) : "";
      if (html.length > 50000) return fail("Rich text must be 50,000 characters or fewer");
      if (!html.trim()) return field.required ? fail("Required") : "";
      return sanitizeHtml(html);
    }

    case "color": {
      if (!raw) return "";
      return /^#[0-9a-fA-F]{3,8}$/.test(raw) ? raw : fail("Use a hex color like #EA580C");
    }

    default: {
      if (!raw) return field.required ? fail("Required") : "";
      return raw.slice(0, field.type === "textarea" ? 10000 : 500);
    }
  }
}

export function parseResourceForm(
  config: ResourceConfig,
  formData: FormData,
  mode: "create" | "update"
): ParsedForm {
  const errors: Record<string, string> = {};
  const flat: Record<string, unknown> = {};
  for (const field of allFields(config)) {
    if (mode === "update" && field.createOnly) continue;
    const value = parseField(field, formData, errors);
    if (value === undefined) continue;
    if (mode === "create" && (value === null || value === "")) continue;
    flat[field.name] = value;
    if (field.assetPath) {
      const assetId = text(formData, field.assetPath);
      if (assetId && !isObjectId(assetId)) {
        errors[field.assetPath] = "Select a valid media-library image.";
      } else {
        flat[field.assetPath] = assetId || null;
      }
    }
  }
  return { flat, errors };
}

export function nest(flat: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(flat)) setPath(out, k, v);
  return out;
}
