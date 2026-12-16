export function loc(
  value?: { en?: string; hi?: string } | string | null,
  prefer: "en" | "hi" = "en"
) {
  if (!value) return "—";
  if (typeof value === "string") return value || "—";
  return value[prefer] || value.en || value.hi || "—";
}

export function formatDate(value?: Date | string | null) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}
