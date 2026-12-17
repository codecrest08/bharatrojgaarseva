import { NextResponse } from "next/server";
import { listLatestPublicEvents, listPublicEvents } from "@/services/public-events";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") === "completed" ? "completed" : "active";

  try {
    const order = searchParams.get("order");
    const requestedLimit = Number(searchParams.get("limit")) || 5;
    const events =
      order === "latest"
        ? await listLatestPublicEvents(requestedLimit)
        : await listPublicEvents(status);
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
