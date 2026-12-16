import type { Locale, LocalizedString } from "@/types";

/** Client-safe helper: choose the right language string with fallbacks. */
export function pickLocalized(
  value: Partial<LocalizedString> | null | undefined,
  locale: Locale
): string {
  if (!value) return "";
  return value[locale] || value.en || value.hi || "";
}
