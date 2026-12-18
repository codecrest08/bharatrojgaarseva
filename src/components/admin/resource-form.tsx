"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageField } from "@/components/admin/image-field";
import { RichTextField } from "@/components/admin/rich-text-field";
import { saveResource } from "@/app/admin/(dashboard)/actions/resource";
import type { FieldDef, Option, ResourceConfig } from "@/lib/admin/resources";
import type { ActionState } from "@/lib/admin/resource-utils";
import type { ModuleKey } from "@/lib/permissions/roles";
import { cn } from "@/lib/utils";

type Values = Record<string, string | string[] | boolean>;

function FieldShell({
  field,
  error,
  children,
}: {
  field: FieldDef;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", field.full && "md:col-span-2")}>
      {field.type !== "checkbox" ? (
        <Label htmlFor={field.name}>
          {field.label}
          {field.required ? <span className="ml-0.5 text-destructive">*</span> : null}
        </Label>
      ) : null}
      {children}
      {field.help ? <p className="text-xs text-muted-foreground">{field.help}</p> : null}
      {error ? (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const selectClass =
  "flex h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function ColorField({ field, defaultValue }: { field: FieldDef; defaultValue: string }) {
  const [value, setValue] = React.useState(defaultValue);
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label={`${field.label} picker`}
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#ffffff"}
        onChange={(e) => setValue(e.target.value)}
        className="h-10 w-12 cursor-pointer rounded-lg border bg-white p-1"
      />
      <Input id={field.name} name={field.name} value={value} onChange={(e) => setValue(e.target.value)} placeholder="#EA580C" />
    </div>
  );
}

function MultiRefField({
  field,
  options,
  defaultValue,
}: {
  field: FieldDef;
  options: Option[];
  defaultValue: string[];
}) {
  const [filter, setFilter] = React.useState("");
  const [selected, setSelected] = React.useState<Set<string>>(new Set(defaultValue));
  const shown = options.filter((o) => o.label.toLowerCase().includes(filter.toLowerCase()) || selected.has(o.value));
  return (
    <div className="rounded-xl border bg-white p-2">
      <Input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter list…"
        className="mb-2 h-9"
        aria-label={`Filter ${field.label}`}
      />
      <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
        {shown.length === 0 ? <p className="p-2 text-sm text-muted-foreground">Nothing to select.</p> : null}
        {shown.map((o) => (
          <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-muted">
            <input
              type="checkbox"
              name={field.name}
              value={o.value}
              checked={selected.has(o.value)}
              onChange={(e) => {
                const next = new Set(selected);
                if (e.target.checked) next.add(o.value);
                else next.delete(o.value);
                setSelected(next);
              }}
            />
            <span className="truncate">{o.label}</span>
          </label>
        ))}
      </div>
      <p className="mt-1 px-2 text-xs text-muted-foreground">{selected.size} selected</p>
    </div>
  );
}

function renderField(
  field: FieldDef,
  values: Values,
  errors: Record<string, string>,
  refOptions: Record<string, Option[]>,
  mode: "create" | "update",
  disabled: boolean,
  uploadModule: ModuleKey,
  uploadAction: "create" | "edit",
  showLibrary: boolean
) {
  if (field.createOnly && mode === "update") {
    const current = String(values[field.name] ?? "");
    const label = (refOptions[field.ref || ""] || []).find((o) => o.value === current)?.label || current || "—";
    return (
      <FieldShell key={field.name} field={{ ...field, required: false }}>
        <div className="flex h-10 items-center rounded-xl border bg-muted px-3 text-sm text-muted-foreground">{label}</div>
      </FieldShell>
    );
  }

  const error = errors[field.name];
  const dv = values[field.name];
  let control: React.ReactNode;

  switch (field.type) {
    case "richtext":
      control = <RichTextField name={field.name} value={String(dv ?? "")} disabled={disabled} required={field.required} />;
      break;
    case "textarea":
      control = (
        <Textarea
          id={field.name}
          name={field.name}
          defaultValue={String(dv ?? "")}
          rows={4}
          placeholder={field.placeholder}
          required={field.required}
          aria-invalid={Boolean(error)}
        />
      );
      break;
    case "json":
      control = (
        <Textarea
          id={field.name}
          name={field.name}
          defaultValue={String(dv ?? "{}")}
          rows={8}
          className="font-mono text-[13px]"
          spellCheck={false}
        />
      );
      break;
    case "lines":
      control = (
        <Textarea
          id={field.name}
          name={field.name}
          defaultValue={String(dv ?? "")}
          rows={4}
          className="font-mono text-[13px]"
          placeholder={(field.columns || []).join(" | ")}
          spellCheck={false}
        />
      );
      break;
    case "select":
      control = (
        <select id={field.name} name={field.name} defaultValue={String(dv ?? "")} required={field.required} className={selectClass}>
          {!field.required ? <option value="">— Not set —</option> : null}
          {(field.options || []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "ref":
      control = (
        <select id={field.name} name={field.name} defaultValue={String(dv ?? "")} className={selectClass}>
          <option value="">— None —</option>
          {(refOptions[field.ref || ""] || []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "multiref":
      control = (
        <MultiRefField field={field} options={refOptions[field.ref || ""] || []} defaultValue={(dv as string[]) || []} />
      );
      break;
    case "checkbox":
      control = (
        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            id={field.name}
            name={field.name}
            defaultChecked={Boolean(dv)}
            className="size-4 rounded border-input accent-[var(--saffron)]"
          />
          {field.label}
        </label>
      );
      break;
    case "image":
      control = (
        <ImageField
          name={field.name}
          defaultValue={String(dv ?? "")}
          assetName={field.assetPath}
          defaultAssetId={field.assetPath ? String(values[field.assetPath] ?? "") : ""}
          folder={field.uploadFolder}
          module={uploadModule}
          action={uploadAction}
          showLibrary={showLibrary}
        />
      );
      break;
    case "color":
      control = <ColorField field={field} defaultValue={String(dv ?? "")} />;
      break;
    default: {
      const type =
        field.type === "number"
          ? "number"
          : field.type === "date"
            ? "date"
            : field.type === "datetime"
              ? "datetime-local"
              : field.type === "url"
                ? "url"
                : field.type === "email"
                  ? "email"
                : "text";
      control = (
        <Input
          id={field.name}
          name={field.name}
          type={type}
          min={field.min}
          step={field.type === "number" ? "any" : undefined}
          defaultValue={String(dv ?? "")}
          placeholder={field.placeholder}
          required={field.required}
          aria-invalid={Boolean(error)}
          maxLength={field.type === "number" ? undefined : 500}
        />
      );
    }
  }

  return (
    <FieldShell key={field.name} field={field} error={error}>
      {control}
    </FieldShell>
  );
}

export function ResourceForm({
  config,
  id,
  values,
  refOptions,
  canEdit,
  canPublish = true,
  canUseMediaLibrary = true,
}: {
  config: ResourceConfig;
  id: string | null;
  values: Values;
  refOptions: Record<string, Option[]>;
  canEdit: boolean;
  canPublish?: boolean;
  canUseMediaLibrary?: boolean;
}) {
  const router = useRouter();
  const mode = id ? "update" : "create";
  const [state, setState] = React.useState<ActionState>({});
  const [pending, startTransition] = React.useTransition();

  // Submitted manually (instead of via a form action) so React does not reset the
  // uncontrolled inputs when validation fails.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    if (config.key === "events" && submitter instanceof HTMLButtonElement && submitter.name === "eventStatus") {
      formData.set("eventStatus", submitter.value);
    }
    if (formData.getAll("pendingImageUpload").some((value) => value === "true")) {
      toast.error("Upload or remove the selected image before saving.");
      return;
    }
    startTransition(async () => {
      try {
        setState(await saveResource(config.key, id, {}, formData));
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        const isStaleAction = /Failed to find Server Action|Failed to find Server Reference/i.test(message);
        const isNetworkError = /Failed to fetch|NetworkError|Network request failed|Load failed/i.test(message);
        const resourceName = config.singular.toLowerCase();
        let errorMessage = `The ${resourceName} save request did not complete. Refresh and retry; if it repeats, check the production server logs.`;
        if (isStaleAction) {
          errorMessage = "This page is from an older deployment. Refresh to load the latest version, then try saving again.";
        } else if (isNetworkError) {
          errorMessage = `Could not reach the server to save this ${resourceName}. Check your connection and try again.`;
        }
        setState({
          ok: false,
          error: errorMessage,
        });
      }
    });
  };

  React.useEffect(() => {
    if (state.ok) {
      toast.success(state.message || "Saved");
      router.push(`/admin/${config.key}`);
      router.refresh();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state, router, config.key]);

  const errors = state.fieldErrors || {};
  const isPublicEvent =
    config.key === "events" &&
    ["published", "upcoming", "ongoing"].includes(String(values.status || ""));
  const canSaveAsDraft = canEdit && (!isPublicEvent || canPublish);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <fieldset disabled={!canEdit || pending} className="space-y-6">
        {config.groups.map((group) => (
          <Card key={group.title}>
            <CardHeader>
              <CardTitle className="text-base">{group.title}</CardTitle>
              {group.description ? <p className="text-sm text-muted-foreground">{group.description}</p> : null}
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {group.fields.map((f) =>
                renderField(
                  f,
                  values,
                  errors,
                  refOptions,
                  mode,
                  !canEdit || pending,
                  config.module,
                  mode === "create" ? "create" : "edit",
                  canUseMediaLibrary
                )
              )}
            </CardContent>
          </Card>
        ))}
      </fieldset>

      {state.error && !state.ok ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-3 border-t bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button variant="ghost" asChild>
          <Link href={`/admin/${config.key}`}>{canEdit ? "Cancel" : "Back"}</Link>
        </Button>
        {canEdit ? (
          config.key === "events" ? (
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="submit" name="eventStatus" value="draft" variant="outline" disabled={pending || !canSaveAsDraft}>
                {pending ? <Loader2 className="animate-spin" /> : <Save />}
                Save as Draft
              </Button>
              <Button type="submit" name="eventStatus" value="published" disabled={pending || !canPublish}>
                {pending ? <Loader2 className="animate-spin" /> : <Save />}
                Publish Event
              </Button>
            </div>
          ) : (
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : <Save />}
              {mode === "create"
                ? config.key === "jobs"
                  ? "Publish vacancy"
                  : `Create ${config.singular.toLowerCase()}`
                : "Save changes"}
            </Button>
          )
        ) : (
          <span className="text-sm text-muted-foreground">You have view-only access.</span>
        )}
      </div>
    </form>
  );
}
