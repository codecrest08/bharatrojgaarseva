import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/about",
    "/mahotsav",
    "/mahotsav-full-details",
    "/events",
    "/jobs",
    "/companies",
    "/how-it-works",
    "/upskilling",
    "/partners",
    "/team",
    "/gallery",
    "/media",
    "/success-stories",
    "/faq",
    "/contact",
    "/register",
    "/employer/register",
    "/privacy-policy",
    "/terms-and-conditions",
    "/disclaimer",
  ];

  return routes.map((route) => ({
    url: absoluteUrl(route),
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
