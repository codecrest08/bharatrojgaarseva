import { NextResponse } from "next/server";
import { getPublicEvent } from "@/services/public-events";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) {
    return NextResponse.json(
      { error: "Event not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const event = await getPublicEvent(slug);
    if (!event) {
      return NextResponse.json(
        { error: "Event not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { event },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Could not load public event:", error);
    return NextResponse.json(
      { error: "Events are temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
