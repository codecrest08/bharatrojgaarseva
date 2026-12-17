"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef as TColumnDef,
  type RowSelectionState,
  type VisibilityState,
} from "@tanstack/react-table";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Columns3,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/admin/status-badge";
import { EmptyState } from "@/components/admin/empty-state";
import { bulkAction, deleteResource, duplicateResource, rowAction, type BulkAction } from "@/app/admin/(dashboard)/actions/resource";
import type { ColumnDef, ResourceConfig } from "@/lib/admin/resources";
import { getPath } from "@/lib/admin/resource-utils";
import { cn } from "@/lib/utils";

type Row = Record<string, unknown>;

export type TablePerms = {
  create: boolean;
  edit: boolean;
  delete: boolean;
  publish: boolean;
  export: boolean;
  rowActions: string[];
};

type Props = {
  config: ResourceConfig;
  rows: Row[];
  total: number;
  params: {
    q: string;
    page: number;
    pageSize: number;
    sort?: string;
    dir: 1 | -1;
    filters: Record<string, string>;
  };
  perms: TablePerms;
};

function fmtDate(value: unknown, withTime: boolean) {
  if (!value) return "—";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" } : { timeZone: "Asia/Kolkata" }),
  });
}

function renderCell(col: ColumnDef, row: Row) {
  const value = getPath(row, col.path);
  switch (col.kind) {
    case "bilingual": {
      const v = (value || {}) as { en?: string; hi?: string };
      if (!v.en && !v.hi) return "—";
      return (
        <div className="max-w-[260px]">
          <div className="truncate font-medium">{v.en || v.hi}</div>
          {v.hi && v.en ? <div className="font-hindi truncate text-xs text-muted-foreground">{v.hi}</div> : null}
        </div>
      );
    }
    case "badge":
      return <StatusBadge status={value as string} />;
    case "date":
      return fmtDate(value, false);
    case "datetime":
      return fmtDate(value, true);
    case "bool":
      return value ? <Check className="size-4 text-green" aria-label="Yes" /> : <span className="text-muted-foreground">—</span>;
    case "number":
      return value === undefined || value === null || value === "" ? "—" : String(value);
    case "image":
      return value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={String(value)} alt="" className="size-10 rounded-md border object-cover" loading="lazy" />
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    case "list":
      return Array.isArray(value) && value.length ? `${value.length} item${value.length > 1 ? "s" : ""}` : "—";
    case "ref": {
      const obj = value as Row | null;
      if (!obj || typeof obj !== "object") return "—";
      const label = getPath(obj, col.refLabel || "name");
      if (label && typeof label === "object") {
        const l = label as { en?: string; hi?: string };
        return <span className="block max-w-[220px] truncate">{l.en || l.hi || "—"}</span>;
      }
      return <span className="block max-w-[220px] truncate">{label ? String(label) : "—"}</span>;
    }
    default:
      return value === undefined || value === null || value === "" ? "—" : (
        <span className="block max-w-[260px] truncate">{String(value)}</span>
      );
  }
}

function idOf(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && "_id" in (value as Row)) return String((value as Row)._id);
  return "";
}

function fillPattern(pattern: string, row: Row) {
  return pattern.replace(/\{(\w+)\}/g, (_, key: string) => (key === "id" ? String(row._id) : idOf(row[key])));
}

export function DataTable({ config, rows, total, params, perms }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = React.useTransition();
  const [busy, setBusy] = React.useState(false);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [visibility, setVisibility] = React.useState<VisibilityState>(() =>
    Object.fromEntries(config.columns.filter((c) => c.hiddenByDefault).map((c) => [c.path, false]))
  );
  const [search, setSearch] = React.useState(params.q);

  React.useEffect(() => setSearch(params.q), [params.q]);
  React.useEffect(() => setRowSelection({}), [rows]);

  const update = React.useCallback(
    (patch: Record<string, string | undefined>, resetPage = true) => {
      const sp = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined || v === "") sp.delete(k);
        else sp.set(k, v);
      }
      if (resetPage && !("page" in patch)) sp.delete("page");
      startTransition(() => router.replace(`${pathname}?${sp.toString()}`));
    },
    [pathname, router, searchParams]
  );

  const columns = React.useMemo<TColumnDef<Row>[]>(() => {
    const select: TColumnDef<Row> = {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() && "indeterminate")}
          onCheckedChange={(v) => table.toggleAllRowsSelected(Boolean(v))}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
          aria-label="Select row"
        />
      ),
      enableHiding: false,
    };
    const data: TColumnDef<Row>[] = config.columns.map((col) => ({
      id: col.path,
      header: col.label,
      cell: ({ row }) => renderCell(col, row.original),
    }));
    return [select, ...data];
  }, [config.columns]);

  const table = useReactTable({
    data: rows,
    columns,
    getRowId: (row) => String(row._id),
    getCoreRowModel: getCoreRowModel(),
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setVisibility,
    state: { rowSelection, columnVisibility: visibility },
    manualPagination: true,
    manualSorting: true,
    enableRowSelection: true,
  });

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);
  const pageCount = Math.max(1, Math.ceil(total / params.pageSize));
  const base = `/admin/${config.key}`;

  const exportQuery = new URLSearchParams(searchParams.toString());
  exportQuery.delete("page");

  async function run(task: () => Promise<{ ok?: boolean; error?: string; message?: string }>) {
    setBusy(true);
    try {
      const res = await task();
      if (res.ok) {
        toast.success(res.message || "Done");
        router.refresh();
      } else {
        toast.error(res.error || "Action failed");
      }
    } catch {
      toast.error("Action failed");
    } finally {
      setBusy(false);
    }
  }

  const onBulk = (action: BulkAction, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    void run(() => bulkAction(config.key, action, selectedIds));
  };

  const hasFlag = config.groups.some((g) => g.fields.some((f) => ["isActive", "isVisible", "isEnabled"].includes(f.name)));
  const sortField = params.sort || config.defaultSort?.field;
  const sortDir = params.sort ? params.dir : config.defaultSort?.dir ?? params.dir;

  return (
    <div className="space-y-4">
      {/* toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border bg-white p-3 md:flex-row md:flex-wrap md:items-center">
        <form
          className="relative min-w-[220px] flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: search.trim() || undefined });
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${config.label.toLowerCase()}…`}
            className="pl-9"
            aria-label="Search"
            maxLength={100}
          />
        </form>

        {(config.filters || []).map((f) => (
          <select
            key={f.name}
            aria-label={f.label}
            value={params.filters[f.name] || ""}
            onChange={(e) => update({ [f.name]: e.target.value || undefined })}
            className="h-10 rounded-xl border bg-white px-3 text-sm"
          >
            <option value="">All {f.label.toLowerCase()}</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ))}

        <div className="flex items-center gap-2 md:ml-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Columns3 /> Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table
                .getAllLeafColumns()
                .filter((c) => c.getCanHide())
                .map((c) => (
                  <DropdownMenuItem
                    key={c.id}
                    onSelect={(e) => {
                      e.preventDefault();
                      c.toggleVisibility(!c.getIsVisible());
                    }}
                  >
                    <span className="mr-2 inline-flex size-4 items-center justify-center">
                      {c.getIsVisible() ? <Check className="size-4" /> : null}
                    </span>
                    {String(c.columnDef.header)}
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="sm" onClick={() => router.refresh()} aria-label="Refresh">
            <RefreshCw className={cn(pending && "animate-spin")} /> Refresh
          </Button>

          {perms.export ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download /> Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <a href={`/api/admin/export/${config.key}?${exportQuery}&format=csv`}>CSV (current filters)</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href={`/api/admin/export/${config.key}?${exportQuery}&format=xlsx`}>Excel (current filters)</a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>

      {/* bulk bar */}
      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-saffron/30 bg-saffron-light px-4 py-2 text-sm">
          <span className="font-semibold">{selectedIds.length} selected</span>
          {config.statusField && perms.publish ? (
            <>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => onBulk("publish")}>
                Publish
              </Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => onBulk("unpublish")}>
                Unpublish
              </Button>
            </>
          ) : null}
          {hasFlag && perms.edit ? (
            <>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => onBulk("enable")}>
                Enable
              </Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => onBulk("disable")}>
                Disable
              </Button>
            </>
          ) : null}
          {perms.delete && config.canDelete !== false ? (
            <Button
              size="sm"
              variant="destructive"
              disabled={busy}
              onClick={() => onBulk("delete", `Delete ${selectedIds.length} selected record(s)?`)}
            >
              <Trash2 /> Delete
            </Button>
          ) : null}
          {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        </div>
      ) : null}

      {/* table */}
      <div className={cn("overflow-x-auto rounded-xl border bg-white transition-opacity", pending && "opacity-60")}>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => {
                  const sortable = header.column.id !== "select";
                  const active = sortField === header.column.id;
                  return (
                    <TableHead key={header.id} className="whitespace-nowrap">
                      {header.isPlaceholder ? null : sortable ? (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 font-semibold hover:text-primary"
                          onClick={() =>
                            update(
                              active
                                ? { sort: header.column.id, dir: sortDir === 1 ? "desc" : "asc" }
                                : { sort: header.column.id, dir: "asc" }
                            )
                          }
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {active ? (
                            sortDir === 1 ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />
                          ) : (
                            <ArrowUpDown className="size-3.5 opacity-40" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  );
                })}
                <TableHead className="w-12 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={table.getVisibleLeafColumns().length + 1}>
                  <EmptyState
                    title={params.q || Object.keys(params.filters).length ? "No matching records" : `No ${config.label.toLowerCase()} yet`}
                    description={
                      params.q || Object.keys(params.filters).length
                        ? "Try changing or clearing your search and filters."
                        : perms.create && config.canCreate !== false
                          ? "Create the first one to get started."
                          : "Records will appear here when they are received."
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => {
                const original = row.original;
                const id = String(original._id);
                return (
                  <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {cell.column.id === config.columns[0]?.path && perms.edit ? (
                          <Link href={`${base}/${id}/edit`} className="font-medium hover:text-primary hover:underline">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </Link>
                        ) : (
                          flexRender(cell.column.columnDef.cell, cell.getContext())
                        )}
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label="Row actions" disabled={busy}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`${base}/${id}/edit`}>
                              <Pencil className="mr-2 size-4" /> {perms.edit ? "Edit" : "View"}
                            </Link>
                          </DropdownMenuItem>
                          {config.previewPattern &&
                          original.slug &&
                          (config.key !== "events" ||
                            ["published", "upcoming", "ongoing", "completed"].includes(String(original.status))) ? (
                            <DropdownMenuItem asChild>
                              <a href={config.previewPattern.replace("{slug}", String(original.slug))} target="_blank" rel="noreferrer">
                                <ExternalLink className="mr-2 size-4" />
                                {config.key === "events" ? "View event" : "Preview"}
                              </a>
                            </DropdownMenuItem>
                          ) : null}
                          {config.canDuplicate && perms.create ? (
                            <DropdownMenuItem onSelect={() => void run(() => duplicateResource(config.key, id))}>
                              <Copy className="mr-2 size-4" /> Duplicate
                            </DropdownMenuItem>
                          ) : null}
                          {(config.rowActions || [])
                            .filter((a) => perms.rowActions.includes(a.id))
                            .map((a) => (
                              <DropdownMenuItem
                                key={a.id}
                                onSelect={() => {
                                  if (a.confirm && !window.confirm(a.confirm)) return;
                                  void run(() => rowAction(config.key, id, a.id));
                                }}
                                className={a.destructive ? "text-destructive" : undefined}
                              >
                                {a.label}
                              </DropdownMenuItem>
                            ))}
                          {(config.extraLinks || []).map((l) => (
                            <DropdownMenuItem asChild key={l.label}>
                              <Link href={fillPattern(l.hrefPattern, original)}>{l.label}</Link>
                            </DropdownMenuItem>
                          ))}
                          {perms.delete && config.canDelete !== false ? (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onSelect={() => {
                                  if (!window.confirm(`Delete this ${config.singular.toLowerCase()}?`)) return;
                                  void run(() => deleteResource(config.key, id));
                                }}
                              >
                                <Trash2 className="mr-2 size-4" /> Delete
                              </DropdownMenuItem>
                            </>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* pagination */}
      <div className="flex flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
        <div>
          {total === 0
            ? "0 records"
            : `Showing ${(params.page - 1) * params.pageSize + 1}–${Math.min(params.page * params.pageSize, total)} of ${total}`}
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2">
            Rows
            <select
              value={params.pageSize}
              onChange={(e) => update({ pageSize: e.target.value })}
              className="h-9 rounded-lg border bg-white px-2"
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <Button
            variant="outline"
            size="sm"
            disabled={params.page <= 1}
            onClick={() => update({ page: String(params.page - 1) }, false)}
          >
            Previous
          </Button>
          <span>
            Page {params.page} of {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={params.page >= pageCount}
            onClick={() => update({ page: String(params.page + 1) }, false)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
