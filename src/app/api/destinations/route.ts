import { NextResponse } from "next/server";
import { destinations } from "@/lib/destinations/data";

export function GET() {
  return NextResponse.json({
    destinations: destinations.map((d) => ({
      id: d.id,
      name: d.name,
      region: d.region,
      tagline: d.tagline,
      pricePerNight: d.pricePerNight,
      activityCount: d.activities.length,
    })),
  });
}
