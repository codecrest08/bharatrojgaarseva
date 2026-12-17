export default function EventsLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading events">
      <div className="space-y-2">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-24 animate-pulse rounded-xl border bg-white" />
        ))}
      </div>
      <div className="h-14 animate-pulse rounded-xl border bg-white" />
      <div className="h-80 animate-pulse rounded-xl border bg-white" />
    </div>
  );
}
