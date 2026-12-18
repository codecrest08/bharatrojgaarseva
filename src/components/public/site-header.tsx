"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

export function SiteHeader({
  locale,
  brandEn,
  brandHi,
  logoUrl,
  navItems,
  whatsappUrl,
  labels,
}: {
  locale: Locale;
  brandEn: string;
  brandHi: string;
  logoUrl?: string;
  navItems: NavItem[];
  whatsappUrl: string;
  labels: {
    adminLogin: string;
    whatsappRegister: string;
  };
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur">
      <div className="tricolor-bar" />
      <div className="container-site flex h-16 items-center justify-between gap-4 lg:h-[76px]">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-saffron-light text-sm font-bold text-saffron">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={brandHi} className="h-9 w-9 object-contain" />
            ) : (
              "BRS"
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-hindi text-base font-bold leading-tight text-foreground sm:text-lg">
              {brandHi}
            </p>
            {brandEn !== brandHi ? (
              <p className="truncate text-xs font-medium text-muted-foreground sm:text-sm">{brandEn}</p>
            ) : null}
          </div>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const isEnquiry = item.href === "/enquiry";
            if (item.children?.length) {
              return (
                <div key={item.href} className="group relative">
                  <button
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-foreground",
                      active && "bg-saffron-light text-saffron"
                    )}
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  <div className="invisible absolute left-0 top-full z-50 min-w-[220px] rounded-xl border bg-white p-2 opacity-0 shadow-md transition group-hover:visible group-hover:opacity-100">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded-lg px-3 py-2 text-sm hover:bg-muted"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  isEnquiry
                    ? "bg-[#EA580C] font-bold text-white shadow-sm hover:bg-[#C2410C] hover:text-white"
                    : "text-foreground/80 hover:bg-muted hover:text-foreground",
                  active && !isEnquiry && "bg-saffron-light text-saffron"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher locale={locale} />
          <Button asChild variant="outline" size="sm" className="hidden lg:inline-flex">
            <Link href="/admin/login">{labels.adminLogin}</Link>
          </Button>
          <Button asChild variant="whatsapp" size="sm" className="hidden md:inline-flex">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle />
              {labels.whatsappRegister}
            </a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="xl:hidden">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>{brandHi}</SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-1">
                {navItems.map((item) => (
                  <div key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "block rounded-lg px-3 py-2 text-sm font-medium",
                        item.href === "/enquiry"
                          ? "bg-[#EA580C] font-bold text-white hover:bg-[#C2410C]"
                          : "hover:bg-muted"
                      )}
                    >
                      {item.label}
                    </Link>
                    {item.children?.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded-lg px-6 py-2 text-sm text-muted-foreground hover:bg-muted"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ))}
                <Button asChild variant="outline" className="mt-4">
                  <Link href="/admin/login">{labels.adminLogin}</Link>
                </Button>
                <Button asChild variant="whatsapp">
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle />
                    {labels.whatsappRegister}
                  </a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
