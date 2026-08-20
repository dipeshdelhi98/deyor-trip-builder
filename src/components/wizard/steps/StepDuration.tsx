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
        <legend className="mb-3 text-xs tracking-[0.18em] uppercase text-dust">
          Trip length
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {DURATIONS.map((bucket) => {
            const selected = state.duration === bucket;
            const meta = DURATION_MAP[bucket as DurationBucket];
            return (
              <button
                key={bucket}
                type="button"
                onClick={() => onChange({ duration: bucket })}
                className={`rounded-sm border px-4 py-4 text-left ${
                  selected
                    ? "border-forest bg-forest text-paper"
                    : "border-line bg-sand hover:border-dust"
                }`}
              >
                <span className="block text-sm tracking-[0.12em] uppercase opacity-80">
                  {bucket} days
                </span>
                <span className="mt-1 block font-display text-xl">
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-start gap-3 border border-line bg-sand px-4 py-3">
        <input
          type="checkbox"
          checked={state.flexibleDates}
          onChange={(event) =>
            onChange({
              flexibleDates: event.target.checked,
              departureDate: event.target.checked ? "" : state.departureDate,
            })
          }
          className="mt-1 accent-forest"
        />
        <span>
          <span className="block font-medium">Dates are flexible</span>
          <span className="text-sm text-dust">
            We will sketch the days without pinning a calendar.
          </span>
        </span>
      </label>

      {!state.flexibleDates ? (
        <label className="block">
          <span className="mb-2 block text-xs tracking-[0.18em] uppercase text-dust">
            Departure date
          </span>
          <input
            type="date"
            value={state.departureDate}
            onChange={(event) => onChange({ departureDate: event.target.value })}
            className="w-full border border-line bg-paper px-4 py-3 outline-none focus:border-forest"
          />
        </label>
      ) : null}
    </div>
  );
}
