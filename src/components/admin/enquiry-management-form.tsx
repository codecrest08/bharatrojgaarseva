"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateEnquiry } from "@/app/admin/(dashboard)/enquiries/actions";

type EnquiryActionState = { ok: boolean; message?: string; error?: string };

const statuses = [
  ["new", "New"],
  ["pending", "Pending"],
  ["contacted", "Contacted"],
  ["in_progress", "In Progress"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["resolved", "Resolved"],
] as const;

export function EnquiryManagementForm({
  id,
  status,
  internalNotes,
  rejectionReason,
}: {
  id: string;
  status: string;
  internalNotes: string;
  rejectionReason: string;
}) {
  const [state, action, pending] = useActionState<EnquiryActionState, FormData>(
    updateEnquiry.bind(null, id),
    { ok: false }
  );

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="status">Enquiry status</Label>
        <select
          id="status"
          name="status"
          defaultValue={status}
          className="flex h-10 w-full rounded-xl border border-input bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="rejectionReason">Rejection reason</Label>
        <Textarea id="rejectionReason" name="rejectionReason" defaultValue={rejectionReason} maxLength={1000} rows={3} />
        <p className="text-xs text-muted-foreground">Required when the status is rejected.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="internalNotes">Internal notes and follow-up</Label>
        <Textarea id="internalNotes" name="internalNotes" defaultValue={internalNotes} maxLength={5000} rows={6} />
      </div>
      {state.error ? <p className="text-sm text-destructive" role="alert">{state.error}</p> : null}
      {state.message ? <p className="text-sm text-green-dark" role="status">{state.message}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save updates"}</Button>
    </form>
  );
}
