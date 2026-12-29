"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { X } from "lucide-react";
import { useState } from "react";
import { adminNavItems } from "@/lib/admin/nav";
import { can } from "@/lib/permissions/roles";
import type { AdminRole } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const sidebarNavOrder = [
  "/admin/dashboard",
  "/admin/homepage",
  "/admin/banners",
  "/admin/events",
  "/admin/jobs",
  "/admin/applications",
  "/admin/gallery",
  "/admin/enquiries",
];

export function AdminSidebar({ role }: { role?: AdminRole }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navGradient: Record<string, string> = {
    "/admin/dashboard": "from-orange-500 to-amber-500",
    "/admin/homepage": "from-blue-500 to-indigo-500",
    "/admin/banners": "from-pink-500 to-rose-500",
    "/admin/events": "from-purple-500 to-fuchsia-500",
    "/admin/jobs": "from-emerald-500 to-teal-500",
    "/admin/applications": "from-cyan-500 to-blue-500",
    "/admin/gallery": "from-violet-500 to-purple-500",
    "/admin/enquiries": "from-amber-500 to-orange-500",
  };

  const items = sidebarNavOrder.flatMap((href) => {
    const item = adminNavItems.find((candidate) => candidate.href === href);
    return item && can(role, item.module, "view") ? [item] : [];
  });

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}
      <aside
        className={cn(
          "admin-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-slate-200/80 bg-white/95 shadow-xl shadow-slate-200/40 backdrop-blur-xl transition-all duration-300 lg:sticky",
          collapsed ? "w-[72px]" : "w-72",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
      <div className="flex h-[88px] items-center justify-between border-b border-slate-100 px-5">
        {!collapsed ? (
          <Link href="/admin/dashboard" className="flex min-w-0 items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-orange-500 via-amber-500 to-rose-500 text-xl font-bold text-white shadow-lg shadow-orange-500/30">
              भ
            </span>
            <span className="min-w-0">
              <p className="truncate text-base font-bold leading-tight text-slate-900">भारत रोजगार मंच</p>
              <p className="bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-xs font-medium text-transparent">Admin Control Panel</p>
            </span>
          </Link>
        ) : (
          <Link href="/admin/dashboard" className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-orange-500 to-rose-500 text-sm font-bold text-white">
            भ
          </Link>
        )}
        <div className="ml-2 flex items-center">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden shrink-0 rounded-xl lg:inline-flex"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </Button>
          <button
            type="button"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="size-5" />
          </button>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Main Menu</div>
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all",
                active
                  ? `scale-[1.01] bg-gradient-to-r ${navGradient[item.href] || "from-orange-500 to-amber-500"} text-white shadow-lg shadow-orange-500/20`
                  : "text-slate-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-pink-50 hover:text-slate-900",
                collapsed && "justify-center px-2"
              )}
              onClick={() => setMobileOpen(false)}
            >
              <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors", active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-orange-500")}>
                <Icon className="size-4" />
              </span>
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-100 p-4">
        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 p-4">
          <div className="mb-1 flex items-center gap-2.5">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
            </span>
            {!collapsed ? <span className="text-xs font-bold text-emerald-800">MongoDB Live Sync</span> : null}
          </div>
          {!collapsed ? <p className="text-[11px] text-emerald-600">All operations synced for भारत रोजगार मंच.</p> : null}
        </div>
      </div>
      </aside>
      <button
        type="button"
        aria-label="Open sidebar"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-30 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm lg:hidden"
      >
        <span className="sr-only">Open sidebar</span>
        <ChevronRight className="size-5" />
      </button>
    </>
  );
}
