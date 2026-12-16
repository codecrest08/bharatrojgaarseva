export function EmptyState({
  title = "No records found",
  description = "Data will appear here once available. If the database is unavailable, try again later.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-12 text-center">
      <p className="font-medium text-foreground">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
