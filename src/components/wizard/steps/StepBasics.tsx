"use client";

import { ChoiceGroup } from "@/components/wizard/Fields";
import type { WizardState } from "@/lib/wizard/state";
import type { TravelStyle, TripType } from "@/lib/types";

type DestinationCard = {
  id: number;
  name: string;
  region: string;
  tagline: string;
  pricePerNight: number;
};

export function StepBasics({
  state,
  destinations,
  onChange,
}: {
  state: WizardState;
  destinations: DestinationCard[];
  onChange: (patch: Partial<WizardState>) => void;
}) {
  return (
    <div className="space-y-10">
      <div>
        <p className="mb-3 text-center text-xs tracking-[0.18em] uppercase text-mute sm:text-left">
          Destination
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {destinations.map((destination) => {
            const selected = state.destinationId === destination.id;
            return (
              <button
                key={destination.id}
                type="button"
                onClick={() => onChange({ destinationId: destination.id })}
                className={`glass glass-hover min-h-[200px] rounded-3xl p-5 text-left ${
                  selected ? "selected-glow" : ""
                }`}
              >
                <p className="text-[11px] tracking-[0.16em] uppercase text-mint">
                  {destination.region}
                </p>
                <h3 className="font-display mt-2 text-xl leading-tight text-pretty sm:text-2xl">
                  {destination.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-mute">
                  {destination.tagline}
                </p>
                <p className="mt-6 text-sm text-amber">
                  from ₹{destination.pricePerNight.toLocaleString("en-IN")} / night
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <ChoiceGroup<TripType>
        legend="Trip type"
        value={state.tripType}
        onChange={(tripType) => onChange({ tripType })}
        options={[
          {
            value: "custom",
            label: "Custom",
            hint: "A private itinerary shaped around your group",
          },
          {
            value: "group",
            label: "Group",
            hint: "A shared departure with a set rhythm",
          },
        ]}
      />

      <ChoiceGroup<TravelStyle>
        legend="Travel style"
        value={state.travelStyle}
        onChange={(travelStyle) => {
          if (travelStyle === "solo") {
            onChange({
              travelStyle,
              travelers: 1,
              rooms: 1,
              adultsPerRoom: 1,
            });
            return;
          }
          if (travelStyle === "couple") {
            onChange({
              travelStyle,
              travelers: Math.max(2, state.travelers === 1 ? 2 : state.travelers),
              adultsPerRoom: 2,
            });
            return;
          }
          onChange({ travelStyle });
        }}
        options={[
          { value: "solo", label: "Solo", hint: "One traveler, one room" },
          { value: "couple", label: "Couple", hint: "Two people, shared stay" },
          { value: "friends", label: "Friends", hint: "A small crew" },
          { value: "family", label: "Family", hint: "Rooms paced for a family" },
        ]}
      />
    </div>
  );
}
