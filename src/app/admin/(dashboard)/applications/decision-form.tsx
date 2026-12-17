"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { decideApplication } from "./actions";

export function ApplicationDecisionForm({
  id,
  kind,
  status,
  canDecide,
}: {
  id: string;
  kind: "job" | "enquiry";
  status: string;
  canDecide: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [decision, setDecision] = useState<"approved" | "rejected">("approved");
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();
  const finalDecision = ["approved", "rejected", "selected", "joined"].includes(status);

  if (!canDecide) return <p className="text-sm text-muted-foreground">You have view-only access.</p>;
  if (finalDecision) {
    return <p className="text-sm font-medium text-muted-foreground">A final decision has already been recorded.</p>;
  }

  function submit() {
    if (decision === "rejected" && reason.trim().length < 5) {
      toast.error("Enter a rejection reason of at least 5 characters.");
      return;
    }
    startTransition(async () => {
      try {
        const result = await decideApplication(kind, id, decision, reason);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success(result.message);
        setOpen(false);
        setReason("");
        router.refresh();
      } catch {
        toast.error("Could not save this decision. Please try again.");
      }
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => { setDecision("approved"); setOpen(true); }}>Approve application</Button>
        <Button type="button" variant="destructive" onClick={() => { setDecision("rejected"); setOpen(true); }}>Reject application</Button>
      </div>
      <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{decision === "approved" ? "Approve application?" : "Reject application?"}</DialogTitle>
            <DialogDescription>
              {decision === "approved"
                ? "This records the application as approved and prevents a duplicate decision."
                : "This records the rejection and saves the reason in the application history."}
            </DialogDescription>
          </DialogHeader>
          {decision === "rejected" ? (
            <div className="space-y-2">
              <Label htmlFor="rejection-reason">Rejection reason</Label>
              <Textarea
                id="rejection-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={1000}
                rows={4}
                required
              />
            </div>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={pending} onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              type="button"
              variant={decision === "rejected" ? "destructive" : "default"}
              disabled={pending || (decision === "rejected" && reason.trim().length < 5)}
              onClick={submit}
            >
              {pending ? "Saving..." : decision === "approved" ? "Confirm approval" : "Confirm rejection"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
