"use client";

import { DURATION_MAP } from "@/lib/itinerary/duration";
import { DURATIONS, type DurationBucket } from "@/lib/types";
import type { WizardState } from "@/lib/wizard/state";

export function StepDuration({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
}) {
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-3 w-full text-center text-xs tracking-[0.18em] uppercase text-mute sm:text-left">
          Trip length
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DURATIONS.map((bucket) => {
            const selected = state.duration === bucket;
            const meta = DURATION_MAP[bucket as DurationBucket];
            return (
              <button
                key={bucket}
                type="button"
                onClick={() => onChange({ duration: bucket })}
                className={`glass glass-hover rounded-3xl px-5 py-5 text-left ${
                  selected ? "selected-glow" : ""
                }`}
              >
                <span className="block text-sm tracking-[0.12em] uppercase text-mute">
                  {bucket} days
                </span>
                <span className="font-display mt-1 block text-xl">
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="glass flex cursor-pointer items-start gap-3 rounded-2xl px-5 py-4">
        <input
          type="checkbox"
          checked={state.flexibleDates}
          onChange={(event) =>
            onChange({
              flexibleDates: event.target.checked,
              departureDate: event.target.checked ? "" : state.departureDate,
            })
          }
          className="mt-1 accent-mint"
        />
        <span>
          <span className="block font-medium">Dates are flexible</span>
          <span className="text-sm text-mute">
            We will sketch the days without pinning a calendar.
          </span>
        </span>
      </label>

      {!state.flexibleDates ? (
        <label className="block">
          <span className="mb-2 block text-xs tracking-[0.18em] uppercase text-mute">
            Departure date
          </span>
          <input
            type="date"
            value={state.departureDate}
            onChange={(event) => onChange({ departureDate: event.target.value })}
            className="glass w-full rounded-2xl px-4 py-3 outline-none focus:border-mint"
          />
        </label>
      ) : null}
    </div>
  );
}
