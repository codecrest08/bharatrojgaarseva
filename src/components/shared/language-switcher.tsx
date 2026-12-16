"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function LanguageSwitcher({ locale }: { locale: "en" | "hi" }) {
  const router = useRouter();

  async function setLocale(next: "en" | "hi") {
    document.cookie = `locale=${next};path=/;max-age=31536000`;
    router.refresh();
  }

  return (
    <div className="flex items-center rounded-xl border border-border bg-white p-0.5 text-xs font-semibold">
      <Button
        type="button"
        variant={locale === "hi" ? "default" : "ghost"}
        size="sm"
        className="h-8 px-2.5"
        onClick={() => setLocale("hi")}
      >
        हिं
      </Button>
      <Button
        type="button"
        variant={locale === "en" ? "default" : "ghost"}
        size="sm"
        className="h-8 px-2.5"
        onClick={() => setLocale("en")}
      >
        EN
      </Button>
    </div>
  );
}
