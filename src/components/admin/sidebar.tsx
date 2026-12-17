"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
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

  const items = sidebarNavOrder.flatMap((href) => {
    const item = adminNavItems.find((candidate) => candidate.href === href);
    return item && can(role, item.module, "view") ? [item] : [];
  });

  return (
    <aside
      className={cn(
        "admin-sidebar sticky top-0 flex h-screen flex-col border-r border-border bg-white transition-all duration-200",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-border px-3">
        {!collapsed ? (
          <Link href="/admin/dashboard" className="min-w-0">
            <p className="truncate text-sm font-bold text-saffron">Bharat Rojgar Seva</p>
            <p className="text-[11px] text-muted-foreground">Admin Panel</p>
          </Link>
        ) : (
          <Link href="/admin/dashboard" className="mx-auto font-bold text-saffron">
            BR
          </Link>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </Button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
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
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-saffron-light text-saffron"
                  : "text-foreground/80 hover:bg-muted hover:text-foreground",
                collapsed && "justify-center px-2"
              )}
            >
              <Icon className="size-4 shrink-0" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
