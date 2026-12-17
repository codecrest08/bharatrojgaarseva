import "server-only";

import { connectDB } from "@/lib/db/mongoose";
import { Event } from "@/models";

export const PUBLIC_EVENT_STATUSES = ["published", "upcoming", "ongoing", "completed"] as const;
export const ACTIVE_EVENT_STATUSES = ["published", "upcoming", "ongoing"] as const;

export async function listPublicEvents(status: "active" | "completed" = "active") {
  await connectDB();
  return Event.find({
    isDeleted: { $ne: true },
    status: status === "completed" ? "completed" : { $in: ACTIVE_EVENT_STATUSES },
  })
    .select("slug title description startsAt eventType status venue bannerUrl cityImageUrl companyCount jobCount registrationOpen isFeatured")
    .sort({ startsAt: status === "completed" ? -1 : 1 })
    .lean();
}

export async function getPublicEvent(slug: string) {
  await connectDB();
  return Event.findOne({
    slug,
    isDeleted: { $ne: true },
    status: { $in: PUBLIC_EVENT_STATUSES },
  })
    .select("slug title description startsAt eventType status venue bannerUrl cityImageUrl companyCount jobCount registrationOpen isFeatured")
    .lean();
}
