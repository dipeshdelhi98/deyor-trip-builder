import { getDestinationById } from "@/lib/destinations/data";
import {
  DURATIONS,
  INTERESTS,
  TRAVEL_STYLES,
  TRIP_TYPES,
  type DurationBucket,
  type Interest,
  type TravelStyle,
  type TripRequest,
  type TripType,
} from "@/lib/types";

export type ValidationResult =
  | { ok: true; data: TripRequest }
  | { ok: false; errors: string[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function todayYmd(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s-]/g, "");
}

export function isValidPhone(phone: string): boolean {
  const compact = normalizePhone(phone);
  return /^(?:\+91)?[6-9]\d{9}$/.test(compact);
}

export function parseTripRequest(body: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(body)) {
    return { ok: false, errors: ["Request body must be a JSON object"] };
  }

  const destinationId = Number(body.destinationId);
  if (!Number.isInteger(destinationId) || !getDestinationById(destinationId)) {
    errors.push("A valid destination is required");
  }

  const tripType = body.tripType;
  if (!TRIP_TYPES.includes(tripType as TripType)) {
    errors.push("Trip type must be group or custom");
  }

  const travelStyle = body.travelStyle;
  if (!TRAVEL_STYLES.includes(travelStyle as TravelStyle)) {
    errors.push("Travel style is required");
  }

  const travelers = Number(body.travelers);
  const rooms = Number(body.rooms);
  const adultsPerRoom = Number(body.adultsPerRoom);

  if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
    errors.push("Travelers must be between 1 and 20");
  }
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > 10) {
    errors.push("Rooms must be between 1 and 10");
  }
  if (
    !Number.isInteger(adultsPerRoom) ||
    adultsPerRoom < 1 ||
    adultsPerRoom > 6
  ) {
    errors.push("Adults per room must be between 1 and 6");
  }

  if (
    Number.isInteger(travelers) &&
    Number.isInteger(rooms) &&
    Number.isInteger(adultsPerRoom) &&
    rooms * adultsPerRoom < travelers
  ) {
    errors.push("Rooms cannot fit the number of travelers");
  }

  if (travelStyle === "solo" && travelers !== 1) {
    errors.push("Solo trips must have exactly 1 traveler");
  }

  const interests = body.interests;
  if (
    !Array.isArray(interests) ||
    interests.length === 0 ||
    !interests.every((item) => INTERESTS.includes(item as Interest))
  ) {
    errors.push("Select at least one valid interest");
  }

  const duration = body.duration;
  if (!DURATIONS.includes(duration as DurationBucket)) {
    errors.push("A valid trip duration is required");
  }

  const flexibleDates = Boolean(body.flexibleDates);
  const departureDate =
    body.departureDate === null || body.departureDate === undefined
      ? null
      : String(body.departureDate);

  if (flexibleDates) {
    // ok
  } else if (!departureDate || !/^\d{4}-\d{2}-\d{2}$/.test(departureDate)) {
    errors.push("Departure date is required unless dates are flexible");
  } else if (departureDate < todayYmd()) {
    errors.push("Departure date cannot be in the past");
  }

  const contact = isRecord(body.contact) ? body.contact : null;
  const name = contact && typeof contact.name === "string" ? contact.name.trim() : "";
  const phone = contact && typeof contact.phone === "string" ? contact.phone.trim() : "";

  if (name.length < 2) {
    errors.push("Name is required");
  }
  if (!isValidPhone(phone)) {
    errors.push("Enter a valid 10-digit Indian mobile number");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const uniqueInterests = [...new Set(interests as Interest[])];

  return {
    ok: true,
    data: {
      destinationId,
      tripType: tripType as TripType,
      travelStyle: travelStyle as TravelStyle,
      travelers,
      rooms,
      adultsPerRoom,
      interests: uniqueInterests,
      duration: duration as DurationBucket,
      departureDate: flexibleDates ? null : departureDate,
      flexibleDates,
      contact: { name, phone: normalizePhone(phone) },
    },
  };
}
