import type { DurationBucket, Interest, TravelStyle, TripRequest, TripType } from "@/lib/types";

export const WIZARD_KEY = "deyor.wizard";
export const ITINERARY_KEY = "deyor.itinerary";

export type WizardState = {
  destinationId: number | null;
  tripType: TripType;
  travelStyle: TravelStyle;
  travelers: number;
  rooms: number;
  adultsPerRoom: number;
  interests: Interest[];
  duration: DurationBucket;
  departureDate: string;
  flexibleDates: boolean;
  contactName: string;
  contactPhone: string;
};

export const defaultWizardState = (): WizardState => ({
  destinationId: null,
  tripType: "custom",
  travelStyle: "couple",
  travelers: 2,
  rooms: 1,
  adultsPerRoom: 2,
  interests: [],
  duration: "5-7",
  departureDate: "",
  flexibleDates: true,
  contactName: "",
  contactPhone: "",
});

export function toTripRequest(state: WizardState): TripRequest | null {
  if (state.destinationId === null) return null;

  return {
    destinationId: state.destinationId,
    tripType: state.tripType,
    travelStyle: state.travelStyle,
    travelers: state.travelers,
    rooms: state.rooms,
    adultsPerRoom: state.adultsPerRoom,
    interests: state.interests,
    duration: state.duration,
    departureDate: state.flexibleDates ? null : state.departureDate || null,
    flexibleDates: state.flexibleDates,
    contact: {
      name: state.contactName,
      phone: state.contactPhone,
    },
  };
}

export function loadWizard(): WizardState {
  if (typeof window === "undefined") return defaultWizardState();
  try {
    const raw = sessionStorage.getItem(WIZARD_KEY);
    if (!raw) return defaultWizardState();
    return { ...defaultWizardState(), ...JSON.parse(raw) };
  } catch {
    return defaultWizardState();
  }
}

export function saveWizard(state: WizardState) {
  sessionStorage.setItem(WIZARD_KEY, JSON.stringify(state));
}
