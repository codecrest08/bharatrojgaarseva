import { cookies } from "next/headers";
import type { Locale } from "@/types";
import en from "@/messages/en.json";
import hi from "@/messages/hi.json";

const dictionaries = { en, hi } as const;

export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const value = cookieStore.get("locale")?.value;
  return value === "en" ? "en" : "hi";
}

export async function getDictionary() {
  const locale = await getLocale();
  return { locale, t: dictionaries[locale] };
}

export { pickLocalized } from "./pick";
