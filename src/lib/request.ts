import "server-only";
import { headers } from "next/headers";

export async function getClientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  return (forwarded?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}
