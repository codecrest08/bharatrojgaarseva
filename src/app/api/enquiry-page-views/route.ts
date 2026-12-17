import { createHash, randomUUID } from "node:crypto";
import { authorizeApi, json } from "@/lib/admin/api";
import { connectDB } from "@/lib/db/mongoose";
import { getClientIp } from "@/lib/request";
import { rateLimit } from "@/lib/rate-limit";
import { EnquiryPageView, EnquiryPageViewRateLimit } from "@/models";

const RATE_WINDOW_MS = 10 * 60_000;
const RATE_LIMIT = 120;
const DAY_MS = 24 * 60 * 60_000;
const INDIA_OFFSET_MS = 330 * 60_000;
const SOURCES = ["whatsapp", "facebook", "google", "direct", "other"] as const;
const SOURCE_LABELS: Record<(typeof SOURCES)[number], string> = {
  whatsapp: "WhatsApp",
  facebook: "Facebook",
  google: "Google",
  direct: "Direct",
  other: "Other",
};

function readText(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function requestHost(request: Request) {
  return (
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host") ||
    ""
  ).toLowerCase();
}

function requestHostname(request: Request) {
  try {
    return new URL(`http://${requestHost(request)}`).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = requestHost(request);
  if (!origin || !host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

function classifySource(utmSource: string, referrerHost: string, siteHost: string) {
  const campaignSource = utmSource.toLowerCase().replace(/[^a-z0-9]/g, "");
  const host = referrerHost.toLowerCase();
  if (
    campaignSource.includes("whatsapp") ||
    campaignSource === "wa" ||
    ["whatsapp.com", "wa.me", "whatsapp.net"].some(
      (domain) => host === domain || host.endsWith(`.${domain}`)
    )
  ) {
    return "whatsapp";
  }
  if (
    campaignSource.includes("facebook") ||
    campaignSource === "fb" ||
    ["facebook.com", "fb.com", "fb.me", "m.me", "messenger.com"].some(
      (domain) => host === domain || host.endsWith(`.${domain}`)
    )
  ) {
    return "facebook";
  }
  if (
    campaignSource.includes("google") ||
    /(^|\.)google\.[a-z.]+$/.test(host)
  ) {
    return "google";
  }
  if (
    campaignSource === "direct" ||
    (!utmSource && (!referrerHost || referrerHost === siteHost.toLowerCase()))
  ) {
    return "direct";
  }
  return "other";
}

function extractHost(value: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.hostname.toLowerCase().slice(0, 253)
      : "";
  } catch {
    return "";
  }
}

function getCookie(request: Request, name: string) {
  const cookies = request.headers.get("cookie")?.split(";") || [];
  const prefix = `${name}=`;
  const value = cookies.map((cookie) => cookie.trim()).find((cookie) => cookie.startsWith(prefix));
  return value?.slice(prefix.length) || "";
}

async function readJsonLimited(request: Request, maxBytes: number): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("invalid-body");

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new Error("body-too-large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
}

function getIndiaParts(date: Date) {
  const local = new Date(date.getTime() + INDIA_OFFSET_MS);
  return {
    year: local.getUTCFullYear(),
    month: local.getUTCMonth(),
    day: local.getUTCDate(),
  };
}

function startOfIndiaDay(date: Date) {
  const { year, month, day } = getIndiaParts(date);
  return new Date(Date.UTC(year, month, day) - INDIA_OFFSET_MS);
}

function startOfIndiaWeek(date: Date) {
  const start = startOfIndiaDay(date);
  const local = new Date(start.getTime() + INDIA_OFFSET_MS);
  const mondayOffset = (local.getUTCDay() + 6) % 7;
  local.setUTCDate(local.getUTCDate() - mondayOffset);
  return new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) -
      INDIA_OFFSET_MS
  );
}

function startOfIndiaMonth(date: Date, monthsBack = 0) {
  const { year, month } = getIndiaParts(date);
  return new Date(Date.UTC(year, month - monthsBack, 1) - INDIA_OFFSET_MS);
}

function dateKey(date: Date) {
  const { year, month, day } = getIndiaParts(date);
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function monthKey(date: Date) {
  const { year, month } = getIndiaParts(date);
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

function dateLabel(date: Date, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-IN", {
    ...options,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

async function consumePersistentLimit(ip: string) {
  const windowStart = Math.floor(Date.now() / RATE_WINDOW_MS) * RATE_WINDOW_MS;
  const ipHash = createHash("sha256").update(ip || "unknown").digest("hex");
  const key = `${ipHash}:${windowStart}`;
  const update = {
    $inc: { count: 1 },
    $setOnInsert: { expiresAt: new Date(windowStart + RATE_WINDOW_MS + DAY_MS) },
  };

  try {
    const bucket = await EnquiryPageViewRateLimit.findOneAndUpdate(
      { key },
      update,
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    )
      .select("count")
      .lean();
    return Boolean(bucket && bucket.count <= RATE_LIMIT);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      const bucket = await EnquiryPageViewRateLimit.findOneAndUpdate(
        { key },
        { $inc: { count: 1 } },
        { returnDocument: "after" }
      )
        .select("count")
        .lean();
      return Boolean(bucket && bucket.count <= RATE_LIMIT);
    }
    throw error;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request) || request.headers.get("sec-fetch-site") === "cross-site") {
    return json({ error: "Invalid request origin." }, 403);
  }

  const userAgent = request.headers.get("user-agent") || "";
  if (
    !userAgent ||
    /bot|crawler|spider|slurp|headless|lighthouse|preview|monitoring/i.test(userAgent)
  ) {
    return json({ error: "Automated traffic is not tracked." }, 400);
  }
  if (!request.headers.get("accept")?.includes("application/json")) {
    return json({ error: "Invalid tracking request." }, 400);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 4096) return json({ error: "Request is too large." }, 413);

  const ip = await getClientIp();
  if (!rateLimit(`enquiry-page-view:${ip}`, RATE_LIMIT, RATE_WINDOW_MS).success) {
    return json({ error: "Rate limit exceeded." }, 429);
  }

  let payload: Record<string, unknown>;
  try {
    const parsed = await readJsonLimited(request, 4096);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return json({ error: "Invalid tracking payload." }, 400);
    }
    payload = parsed as Record<string, unknown>;
  } catch (error) {
    if (error instanceof Error && error.message === "body-too-large") {
      return json({ error: "Request is too large." }, 413);
    }
    return json({ error: "Invalid tracking payload." }, 400);
  }

  const requestId = readText(payload.requestId, 64);
  if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(requestId)) {
    return json({ error: "Invalid tracking request ID." }, 400);
  }

  const utmSource = readText(payload.utm_source, 100);
  const utmMedium = readText(payload.utm_medium, 100);
  const utmCampaign = readText(payload.utm_campaign, 150);
  const referrerHost = extractHost(readText(payload.referrer, 2048));
  const source = classifySource(utmSource, referrerHost, requestHostname(request));
  const storedVisitorId = getCookie(request, "enquiry_visitor");
  const validVisitorId = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(
    storedVisitorId
  );
  const cookieVisitorId = validVisitorId ? storedVisitorId : randomUUID();

  try {
    await connectDB();
    const allowed = await consumePersistentLimit(ip);
    if (!allowed) return json({ error: "Rate limit exceeded." }, 429);

    await EnquiryPageView.create({
      requestId,
      visitorId: createHash("sha256").update(cookieVisitorId).digest("hex"),
      source,
      utmSource,
      utmMedium,
      utmCampaign,
      referrerHost,
      landingPath: "/enquiry",
    });

    const response = json({ ok: true }, 201);
    response.cookies.set("enquiry_visitor", cookieVisitorId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    return response;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return json({ ok: true, duplicate: true });
    }
    console.error("Could not record enquiry page view:", error);
    return json({ error: "Page view tracking is temporarily unavailable." }, 503);
  }
}

type CountRow = { count: number };
type SourceRow = { _id: string; count: number };
type DateCountRow = { _id: string | Date; count: number };
type AnalyticsFacets = {
  daily: DateCountRow[];
  weekly: DateCountRow[];
  monthly: DateCountRow[];
};

export async function GET(request: Request) {
  const authorization = await authorizeApi(request, "enquiries", "view");
  if ("response" in authorization) return authorization.response;

  try {
    await connectDB();
    const now = new Date();
    const todayStart = startOfIndiaDay(now);
    const yesterdayStart = new Date(todayStart.getTime() - DAY_MS);
    const last7DaysStart = new Date(todayStart.getTime() - 6 * DAY_MS);
    const last30DaysStart = new Date(todayStart.getTime() - 29 * DAY_MS);
    const weekStart = startOfIndiaWeek(now);
    const firstWeekStart = new Date(weekStart.getTime() - 11 * 7 * DAY_MS);
    const firstMonthStart = startOfIndiaMonth(now, 11);

    const [
      totalViews,
      todayViews,
      yesterdayViews,
      last7DaysViews,
      last30DaysViews,
      uniqueVisitorRows,
      sourceRows,
      graphRows,
    ] = await Promise.all([
      EnquiryPageView.countDocuments(),
      EnquiryPageView.countDocuments({ createdAt: { $gte: todayStart } }),
      EnquiryPageView.countDocuments({
        createdAt: { $gte: yesterdayStart, $lt: todayStart },
      }),
      EnquiryPageView.countDocuments({ createdAt: { $gte: last7DaysStart } }),
      EnquiryPageView.countDocuments({ createdAt: { $gte: last30DaysStart } }),
      EnquiryPageView.aggregate<CountRow>([
        { $match: { createdAt: { $gte: last30DaysStart } } },
        { $group: { _id: "$visitorId" } },
        { $count: "count" },
      ]).allowDiskUse(true),
      EnquiryPageView.aggregate<SourceRow>([
        { $match: { createdAt: { $gte: last30DaysStart } } },
        { $group: { _id: "$source", count: { $sum: 1 } } },
      ]).allowDiskUse(true),
      EnquiryPageView.aggregate<AnalyticsFacets>([
        { $match: { createdAt: { $gte: firstMonthStart } } },
        {
          $facet: {
            daily: [
              { $match: { createdAt: { $gte: last30DaysStart } } },
              {
                $group: {
                  _id: {
                    $dateToString: {
                      format: "%Y-%m-%d",
                      date: "$createdAt",
                      timezone: "Asia/Kolkata",
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            weekly: [
              { $match: { createdAt: { $gte: firstWeekStart } } },
              {
                $group: {
                  _id: {
                    $dateTrunc: {
                      date: "$createdAt",
                      unit: "week",
                      timezone: "Asia/Kolkata",
                      startOfWeek: "monday",
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
            monthly: [
              {
                $group: {
                  _id: {
                    $dateTrunc: {
                      date: "$createdAt",
                      unit: "month",
                      timezone: "Asia/Kolkata",
                    },
                  },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ]).allowDiskUse(true),
    ]);

    const facets = graphRows[0] || { daily: [], weekly: [], monthly: [] };
    const dailyCounts = new Map(
      facets.daily.map((row) => [String(row._id), row.count])
    );
    const weeklyCounts = new Map(
      facets.weekly.map((row) => [dateKey(new Date(row._id)), row.count])
    );
    const monthlyCounts = new Map(
      facets.monthly.map((row) => [monthKey(new Date(row._id)), row.count])
    );
    const sourceCounts = new Map(sourceRows.map((row) => [row._id, row.count]));
    const daily = Array.from({ length: 30 }, (_, index) => {
      const date = new Date(last30DaysStart.getTime() + index * DAY_MS);
      return {
        label: dateLabel(date, { day: "numeric", month: "short" }),
        count: dailyCounts.get(dateKey(date)) || 0,
      };
    });
    const weekly = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(firstWeekStart.getTime() + index * 7 * DAY_MS);
      return {
        label: dateLabel(date, { day: "numeric", month: "short" }),
        count: weeklyCounts.get(dateKey(date)) || 0,
      };
    });
    const monthly = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(
        Date.UTC(
          getIndiaParts(now).year,
          getIndiaParts(now).month - 11 + index,
          1
        ) - INDIA_OFFSET_MS
      );
      return {
        label: dateLabel(date, { month: "short", year: "2-digit" }),
        count: monthlyCounts.get(monthKey(date)) || 0,
      };
    });
    const sources = SOURCES.map((source) => ({
      source,
      label: SOURCE_LABELS[source],
      count: sourceCounts.get(source) || 0,
    }));

    return json({
      metrics: {
        totalViews,
        todayViews,
        yesterdayViews,
        last7DaysViews,
        last30DaysViews,
        whatsappViews: sourceCounts.get("whatsapp") || 0,
        facebookViews: sourceCounts.get("facebook") || 0,
        googleViews: sourceCounts.get("google") || 0,
        directViews: sourceCounts.get("direct") || 0,
        uniqueVisitors: uniqueVisitorRows[0]?.count || 0,
      },
      daily,
      weekly,
      monthly,
      sources,
      generatedAt: now.toISOString(),
    });
  } catch (error) {
    console.error("Could not load enquiry page analytics:", error);
    return json({ error: "Enquiry page analytics are temporarily unavailable." }, 503);
  }
}
