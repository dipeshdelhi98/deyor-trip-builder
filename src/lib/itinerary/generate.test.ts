import { describe, expect, it } from "vitest";
import { destinations } from "@/lib/destinations/data";
import { resolveDuration } from "@/lib/itinerary/duration";
import { distributeActivities, generateItinerary } from "@/lib/itinerary/generate";
import type { TripRequest } from "@/lib/types";

function baseRequest(overrides: Partial<TripRequest> = {}): TripRequest {
  return {
    destinationId: 1,
    tripType: "custom",
    travelStyle: "couple",
    travelers: 2,
    rooms: 1,
    adultsPerRoom: 2,
    interests: ["adventure", "leisure"],
    duration: "3-5",
    departureDate: "2026-09-15",
    flexibleDates: false,
    contact: { name: "Dipesh Shah", phone: "9876543210" },
    ...overrides,
  };
}

describe("resolveDuration", () => {
  it("maps duration buckets to days and nights", () => {
    expect(resolveDuration("3-5")).toEqual({
      days: 4,
      nights: 3,
      label: "4 days / 3 nights",
    });
    expect(resolveDuration("10+").days).toBe(10);
    expect(resolveDuration("10+").nights).toBe(9);
  });
});

describe("distributeActivities", () => {
  it("uses every preferred activity before repeating or filling unmatched ones", () => {
    const bali = destinations[0];
    const preferred = bali.activities.filter((a) =>
      ["adventure", "leisure"].includes(a.interest),
    );
    const other = bali.activities.filter(
      (a) => !["adventure", "leisure"].includes(a.interest),
    );

    const picks = distributeActivities(preferred, other, 8);
    const firstWave = picks.slice(0, preferred.length);

    expect(firstWave.every((p) => p.preferred)).toBe(true);
    expect(new Set(firstWave.map((p) => p.activity.name)).size).toBe(
      preferred.length,
    );
  });

  it("does not repeat an activity until the available pool is exhausted", () => {
    const bali = destinations[0];
    const preferred = bali.activities.filter((a) => a.interest === "culture");
    const other = bali.activities.filter((a) => a.interest !== "culture");
    const uniqueCount = bali.activities.length;

    const picks = distributeActivities(preferred, other, uniqueCount);
    const names = picks.map((p) => p.activity.name);

    expect(new Set(names).size).toBe(uniqueCount);
  });
});

describe("generateItinerary", () => {
  it("charges lodging plus per-occurrence activity estimates", () => {
    const itinerary = generateItinerary(baseRequest());
    const lodging = 4500 * 3;
    const activities = itinerary.days
      .flatMap((day) => day.slots)
      .reduce((sum, slot) => sum + slot.activity.estimatedCost, 0);

    expect(itinerary.nights).toBe(3);
    expect(itinerary.days).toHaveLength(4);
    expect(itinerary.cost.lodging).toBe(lodging);
    expect(itinerary.cost.activities).toBe(activities);
    expect(itinerary.cost.total).toBe(lodging + activities);
  });

  it("stamps calendar dates from the departure date", () => {
    const itinerary = generateItinerary(baseRequest());
    expect(itinerary.days[0].date).toBe("2026-09-15");
    expect(itinerary.days[1].date).toBe("2026-09-16");
  });
});
