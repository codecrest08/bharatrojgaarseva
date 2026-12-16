import type { NextRequest } from "next/server";
import ExcelJS from "exceljs";
import { authorizeApi, json } from "@/lib/admin/api";
import { listResource, parseListParams } from "@/lib/admin/query";
import { getResource, type FieldDef } from "@/lib/admin/resources";
import { allFields, getPath, safeCell } from "@/lib/admin/resource-utils";
import { logActivity } from "@/services/activity";

export const runtime = "nodejs";
export const maxDuration = 60;

function plain(value: unknown): string | number | boolean {
  if (value === null || value === undefined) return "";
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) {
    return value
      .map((v) => (typeof v === "object" && v ? String(plain(v)) : String(v)))
      .join(", ");
  }
  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    if ("en" in o || "hi" in o) {
      return [o.en, o.hi].filter(Boolean).join(" / ");
    }
    for (const key of ["title", "name", "fullName", "deskNumber"]) {
      if (key in o) return plain(o[key]);
    }
    return o._id ? String(o._id) : JSON.stringify(o);
  }
  return String(value);
}

type Col = { header: string; path: string };

function columnsFor(resourceKey: string): Col[] {
  const config = getResource(resourceKey)!;
  const cols: Col[] = [{ header: "ID", path: "_id" }];
  const seen = new Set<string>(["_id"]);
  for (const c of config.columns) {
    if (c.kind === "image") continue;
    cols.push({ header: c.label, path: c.path });
    seen.add(c.path);
  }
  const skip = new Set<FieldDef["type"]>(["image", "richtext", "json", "lines"]);
  for (const f of allFields(config)) {
    if (skip.has(f.type) || seen.has(f.name)) continue;
    if (f.name.includes("hi") && f.name.endsWith(".hi")) continue;
    cols.push({ header: f.label, path: f.name });
    seen.add(f.name);
  }
  cols.push({ header: "Created", path: "createdAt" });
  return cols;
}

export async function GET(request: NextRequest, ctx: { params: Promise<{ resource: string }> }) {
  const { resource } = await ctx.params;
  const config = getResource(resource);
  if (!config) return json({ error: "Unknown resource" }, 404);

  const auth = await authorizeApi(request, config.module, "export");
  if ("response" in auth) return auth.response;

  const sp = Object.fromEntries(request.nextUrl.searchParams.entries());
  const format = sp.format === "xlsx" ? "xlsx" : "csv";
  const params = parseListParams(sp, config);
  const { rows } = await listResource(config, params, { all: true, fullDocs: true });
  const cols = columnsFor(resource);

  await logActivity({
    adminId: auth.session.user.id,
    action: "export",
    module: config.key,
    meta: { format, count: rows.length },
  });

  const table = rows.map((row) => cols.map((c) => safeCell(plain(getPath(row, c.path)))));
  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `${config.key}-${stamp}.${format}`;

  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(config.label.slice(0, 30));
    ws.addRow(cols.map((c) => c.header)).font = { bold: true };
    for (const r of table) ws.addRow(r);
    ws.columns.forEach((c) => (c.width = 22));
    const buffer = await wb.xlsx.writeBuffer();
    return new Response(buffer as ArrayBuffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const esc = (v: string | number | boolean) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [cols.map((c) => esc(c.header)).join(","), ...table.map((r) => r.map(esc).join(","))].join("\r\n");
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
