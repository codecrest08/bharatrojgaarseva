import Link from "next/link";
import { ExternalLink, KeyRound, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { logoutAdmin } from "@/app/admin/(dashboard)/actions/auth";
import { roleLabel } from "@/lib/admin/labels";
import type { AdminRole } from "@/types";

export function AdminHeader({
  name,
  role,
  title = "Admin",
}: {
  name?: string | null;
  role?: AdminRole;
  title?: string;
}) {
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-xl sm:px-8">
      <div>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Breadcrumbs</p>
        <p className="text-sm font-semibold text-foreground">{title}</p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium leading-tight">{name || "Admin"}</p>
          <Badge variant="saffron" className="mt-0.5">
            {roleLabel(role)}
          </Badge>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/" target="_blank" rel="noreferrer">
            <ExternalLink className="size-4" />
            <span className="hidden sm:inline">View Website</span>
          </Link>
        </Button>
        {role !== "employer" ? (
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/account/password" aria-label="Change password">
              <KeyRound className="size-4" />
              <span className="hidden sm:inline">Password</span>
            </Link>
          </Button>
        ) : null}
        <form action={logoutAdmin}>
          <Button type="submit" variant="ghost" size="sm">
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </form>
      </div>
    </header>
  );
}
