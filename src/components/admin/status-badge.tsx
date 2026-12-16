import { Badge } from "@/components/ui/badge";

const STATUS_VARIANT: Record<string, "default" | "secondary" | "green" | "saffron" | "blue" | "muted" | "outline"> = {
  published: "green",
  active: "green",
  verified: "green",
  open: "green",
  resolved: "green",
  selected: "green",
  joined: "green",
  sent: "green",
  confirmed: "green",
  attended: "green",
  draft: "muted",
  pending: "saffron",
  new: "saffron",
  queued: "saffron",
  submitted: "blue",
  under_review: "blue",
  in_progress: "blue",
  upcoming: "blue",
  ongoing: "blue",
  shortlisted: "blue",
  approved: "green",
  rejected: "outline",
  cancelled: "outline",
  archived: "muted",
  inactive: "muted",
  closed: "muted",
  failed: "outline",
  completed: "green",
};

export function StatusBadge({ status }: { status?: string | null }) {
  if (!status) return <Badge variant="muted">—</Badge>;
  const key = status.toLowerCase();
  return (
    <Badge variant={STATUS_VARIANT[key] || "secondary"} className="capitalize">
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
