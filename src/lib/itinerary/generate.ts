import { getDestinationById } from "@/lib/destinations/data";
import { resolveDuration } from "@/lib/itinerary/duration";
import type {
  Activity,
  DaySlot,
  GeneratedItinerary,
  ItineraryDay,
  TripRequest,
} from "@/lib/types";

const SLOTS_PER_DAY = 2;

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function splitActivities(activities: Activity[], interests: TripRequest["interests"]) {
  const preferred = activities.filter((a) => interests.includes(a.interest));
  const other = activities.filter((a) => !interests.includes(a.interest));
  return { preferred, other };
}

/**
 * Fill morning/afternoon slots by exhausting preferred activities before
 * repeating, then drawing from unmatched activities. Avoids consecutive
 * repeats of the same activity name whenever another option exists.
 */
export function distributeActivities(
  preferred: Activity[],
  other: Activity[],
  slotCount: number,
): { activity: Activity; preferred: boolean }[] {
  if (slotCount <= 0) return [];

  const preferredDeck = preferred.length > 0 ? preferred : other;
  const otherDeck = preferred.length > 0 ? other : [];

  const picks: { activity: Activity; preferred: boolean }[] = [];
  const preferredUsed = new Set<string>();
  const otherUsed = new Set<string>();
  let preferredCursor = 0;
  let otherCursor = 0;

  const nextFrom = (
    deck: Activity[],
    used: Set<string>,
    cursor: number,
    lastName: string | null,
  ): { activity: Activity; nextCursor: number } | null => {
    if (deck.length === 0) return null;

    const unused = deck.filter((a) => !used.has(a.name));
    const pool = unused.length > 0 ? unused : deck;

    for (let i = 0; i < pool.length; i += 1) {
      const candidate = pool[(cursor + i) % pool.length];
      if (candidate.name !== lastName || pool.length === 1) {
        return {
          activity: candidate,
          nextCursor: (cursor + i + 1) % Math.max(pool.length, 1),
        };
      }
    }

    return { activity: pool[cursor % pool.length], nextCursor: (cursor + 1) % pool.length };
  };

  while (picks.length < slotCount) {
    const lastName = picks.at(-1)?.activity.name ?? null;
    const preferredExhausted =
      preferredDeck.length === 0 || preferredUsed.size >= preferredDeck.length;

    let chosen: { activity: Activity; preferred: boolean } | null = null;

    if (!preferredExhausted) {
      const next = nextFrom(preferredDeck, preferredUsed, preferredCursor, lastName);
      if (next) {
        preferredCursor = next.nextCursor;
        preferredUsed.add(next.activity.name);
        chosen = { activity: next.activity, preferred: preferred.includes(next.activity) };
      }
    } else if (otherDeck.length > 0 && otherUsed.size < otherDeck.length) {
      const next = nextFrom(otherDeck, otherUsed, otherCursor, lastName);
      if (next) {
        otherCursor = next.nextCursor;
        otherUsed.add(next.activity.name);
        chosen = { activity: next.activity, preferred: false };
      }
    } else {
      const recyclePreferred = nextFrom(
        preferredDeck,
        new Set(),
        preferredCursor,
        lastName,
      );
      const recycleOther = nextFrom(otherDeck, new Set(), otherCursor, lastName);
      const lastWasPreferred = picks.at(-1)?.preferred ?? false;

      if (recyclePreferred && recycleOther) {
        const pickOther = lastWasPreferred || recyclePreferred.activity.name === lastName;
        if (pickOther && recycleOther.activity.name !== lastName) {
          otherCursor = recycleOther.nextCursor;
          chosen = { activity: recycleOther.activity, preferred: false };
        } else {
          preferredCursor = recyclePreferred.nextCursor;
          chosen = {
            activity: recyclePreferred.activity,
            preferred: preferred.includes(recyclePreferred.activity),
          };
        }
      } else if (recyclePreferred) {
        preferredCursor = recyclePreferred.nextCursor;
        chosen = {
          activity: recyclePreferred.activity,
          preferred: preferred.includes(recyclePreferred.activity),
        };
      } else if (recycleOther) {
        otherCursor = recycleOther.nextCursor;
        chosen = { activity: recycleOther.activity, preferred: false };
      }
    }

    if (!chosen) break;
    picks.push(chosen);
  }

  return picks;
}

export function generateItinerary(request: TripRequest): GeneratedItinerary {
  const destination = getDestinationById(request.destinationId);
  if (!destination) {
    throw new Error("Unknown destination");
  }

  const { days, nights } = resolveDuration(request.duration);
  const { preferred, other } = splitActivities(
    destination.activities,
    request.interests,
  );

  const slots = distributeActivities(preferred, other, days * SLOTS_PER_DAY);
  const itineraryDays: ItineraryDay[] = [];

  for (let i = 0; i < days; i += 1) {
    const daySlots: DaySlot[] = [];
    const morning = slots[i * SLOTS_PER_DAY];
    const afternoon = slots[i * SLOTS_PER_DAY + 1];

    if (morning) {
      daySlots.push({
        period: "Morning",
        activity: morning.activity,
        preferred: morning.preferred,
      });
    }
    if (afternoon) {
      daySlots.push({
        period: "Afternoon",
        activity: afternoon.activity,
        preferred: afternoon.preferred,
      });
    }

    itineraryDays.push({
      day: i + 1,
      date: request.departureDate ? addDays(request.departureDate, i) : null,
      slots: daySlots,
    });
  }

  const lodging = destination.pricePerNight * nights;
  const activitiesCost = slots.reduce(
    (sum, slot) => sum + slot.activity.estimatedCost,
    0,
  );

  return {
    destination,
    request,
    daysCount: days,
    nights,
    days: itineraryDays,
    cost: {
      nights,
      lodging,
      activities: activitiesCost,
      total: lodging + activitiesCost,
      currency: "INR",
    },
  };
}
