import { NextResponse } from "next/server";
import { generateItinerary } from "@/lib/itinerary/generate";
import { parseTripRequest } from "@/lib/itinerary/validate";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { errors: ["Invalid JSON body"] },
      { status: 400 },
    );
  }

  const parsed = parseTripRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ errors: parsed.errors }, { status: 400 });
  }

  const itinerary = generateItinerary(parsed.data);
  return NextResponse.json({ itinerary });
}
