"use client";

import { usePathname } from "next/navigation";

export function PublicChromeVisibility({
  announcement,
  header,
  children,
  footer,
  floatingWhatsApp,
}: {
  announcement: React.ReactNode;
  header: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
  floatingWhatsApp: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/") {
    return <>{children}</>;
  }

  return (
    <>
      {announcement}
      {header}
      <main className="flex-1">{children}</main>
      {footer}
      {floatingWhatsApp}
    </>
  );
}
