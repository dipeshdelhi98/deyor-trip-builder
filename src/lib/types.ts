export const INTERESTS = [
  "adventure",
  "leisure",
  "culture",
  "attractions",
] as const;

export type Interest = (typeof INTERESTS)[number];

export const TRIP_TYPES = ["group", "custom"] as const;
export type TripType = (typeof TRIP_TYPES)[number];

export const TRAVEL_STYLES = ["solo", "friends", "couple", "family"] as const;
export type TravelStyle = (typeof TRAVEL_STYLES)[number];

export const DURATIONS = ["3-5", "5-7", "7-9", "10+"] as const;
export type DurationBucket = (typeof DURATIONS)[number];

export type Activity = {
  name: string;
  interest: Interest;
  estimatedCost: number;
};

export type Destination = {
  id: number;
  name: string;
  region: string;
  tagline: string;
  pricePerNight: number;
  activities: Activity[];
};

export type TripRequest = {
  destinationId: number;
  tripType: TripType;
  travelStyle: TravelStyle;
  travelers: number;
  rooms: number;
  adultsPerRoom: number;
  interests: Interest[];
  duration: DurationBucket;
  departureDate: string | null;
  flexibleDates: boolean;
  contact: {
    name: string;
    phone: string;
  };
};

export type DaySlot = {
  period: "Morning" | "Afternoon";
  activity: Activity;
  preferred: boolean;
};

export type ItineraryDay = {
  day: number;
  date: string | null;
  slots: DaySlot[];
};

export type CostBreakdown = {
  nights: number;
  lodging: number;
  activities: number;
  total: number;
  currency: "INR";
};

export type GeneratedItinerary = {
  destination: Destination;
  request: TripRequest;
  daysCount: number;
  nights: number;
  days: ItineraryDay[];
  cost: CostBreakdown;
};
