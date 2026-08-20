"use client";

import { DURATION_MAP } from "@/lib/itinerary/duration";
import { formatLongDate } from "@/lib/format";
import type { WizardState } from "@/lib/wizard/state";

export function StepReview({
  state,
  destinationName,
  error,
  onChange,
}: {
  state: WizardState;
  destinationName: string;
  error: string | null;
  onChange: (patch: Partial<WizardState>) => void;
}) {
  const duration = DURATION_MAP[state.duration];

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <Summary label="Destination" value={destinationName} />
        <Summary
          label="Shape"
          value={`${state.travelStyle} · ${state.tripType}`}
        />
        <Summary
          label="Party"
          value={`${state.travelers} travelers · ${state.rooms} rooms`}
        />
        <Summary label="Length" value={duration.label} />
        <Summary
          label="Dates"
          value={
            state.flexibleDates
              ? "Flexible"
              : state.departureDate
                ? formatLongDate(state.departureDate)
                : "—"
          }
        />
        <Summary
          label="Interests"
          value={state.interests.join(", ") || "—"}
        />
      </dl>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-xs tracking-[0.18em] uppercase text-mute">
            Your name
          </span>
          <input
            value={state.contactName}
            onChange={(event) => onChange({ contactName: event.target.value })}
            placeholder="As it should appear on the itinerary"
            className="glass w-full rounded-2xl px-4 py-3 outline-none focus:border-mint"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs tracking-[0.18em] uppercase text-mute">
            Phone
          </span>
          <input
            value={state.contactPhone}
            onChange={(event) => onChange({ contactPhone: event.target.value })}
            placeholder="10-digit mobile"
            inputMode="tel"
            className="glass w-full rounded-2xl px-4 py-3 outline-none focus:border-mint"
          />
        </label>
      </div>

      {error ? <p className="text-sm text-rose">{error}</p> : null}
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl px-4 py-4">
      <dt className="text-[11px] tracking-[0.16em] uppercase text-mute">{label}</dt>
      <dd className="mt-1 capitalize">{value}</dd>
    </div>
  );
}
