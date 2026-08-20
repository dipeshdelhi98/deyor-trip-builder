import { NextResponse } from "next/server";
import { generateItinerary } from "@/lib/itinerary/generate";
import { parseTripRequest } from "@/lib/itinerary/validate";
import { renderItineraryPdf } from "@/lib/pdf/render";

export const runtime = "nodejs";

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
  const pdf = await renderItineraryPdf(itinerary);
  const slug = itinerary.destination.name.split(",")[0].trim().replace(/\s+/g, "-");

  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Deyor-${slug}-itinerary.pdf"`,
    },
  });
}
