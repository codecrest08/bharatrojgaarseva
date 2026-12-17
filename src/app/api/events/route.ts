import { NextResponse } from "next/server";
import { listPublicEvents } from "@/services/public-events";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") === "completed" ? "completed" : "active";

  try {
    const events = await listPublicEvents(status);
    return NextResponse.json(
      { events },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Could not load public events:", error);
    return NextResponse.json(
      { error: "Events are temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
