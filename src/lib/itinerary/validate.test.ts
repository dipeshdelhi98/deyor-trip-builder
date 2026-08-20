import { describe, expect, it } from "vitest";
import { parseTripRequest } from "@/lib/itinerary/validate";

const valid = {
  destinationId: 2,
  tripType: "group",
  travelStyle: "friends",
  travelers: 4,
  rooms: 2,
  adultsPerRoom: 2,
  interests: ["culture"],
  duration: "5-7",
  departureDate: "2026-10-01",
  flexibleDates: false,
  contact: { name: "Asha Rao", phone: "+91 98765 43210" },
};

describe("parseTripRequest", () => {
  it("rejects payloads where rooms cannot fit travelers", () => {
    const result = parseTripRequest({
      ...valid,
      travelers: 5,
      rooms: 2,
      adultsPerRoom: 2,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain("Rooms cannot fit the number of travelers");
    }
  });

  it("rejects missing interests", () => {
    const result = parseTripRequest({ ...valid, interests: [] });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain("Select at least one valid interest");
    }
  });

  it("accepts a well-formed request and normalizes phone", () => {
    const result = parseTripRequest(valid);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.contact.phone).toBe("+919876543210");
      expect(result.data.departureDate).toBe("2026-10-01");
    }
  });
});
