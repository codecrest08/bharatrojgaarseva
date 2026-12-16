import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { Job } from "@/models";

const responseHeaders = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const requestedLimit = Number.parseInt(new URL(request.url).searchParams.get("limit") || "", 10);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 6) : 3;

  try {
    await connectDB();
    const jobs = await Job.find({
      status: "published",
      isDeleted: { $ne: true },
    })
      .select(
        "slug title description imageUrl interviewLocation interviewAt salary trade hiringStatus city state country workLocation salaryMin salaryMax salaryFrequency"
      )
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ jobs }, { headers: responseHeaders });
  } catch (error) {
    console.error(
      "Public vacancy listing failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Published vacancies are temporarily unavailable." },
      { status: 503, headers: responseHeaders }
    );
  }
}
