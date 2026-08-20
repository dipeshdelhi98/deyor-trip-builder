"use client";

import { INTERESTS, type Interest } from "@/lib/types";
import type { WizardState } from "@/lib/wizard/state";

const COPY: Record<Interest, { title: string; hint: string }> = {
  adventure: {
    title: "Adventure",
    hint: "Treks, water, and a bit of height",
  },
  leisure: {
    title: "Leisure",
    hint: "Slow mornings, beaches, plantations",
  },
  culture: {
    title: "Culture",
    hint: "Temples, kitchens, old quarters",
  },
  attractions: {
    title: "Attractions",
    hint: "The landmarks you should not skip",
  },
};

export function StepInterests({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
}) {
  function toggle(interest: Interest) {
    const next = state.interests.includes(interest)
      ? state.interests.filter((item) => item !== interest)
      : [...state.interests, interest];
    onChange({ interests: next });
  }

  return (
    <div>
      <p className="mb-6 max-w-xl text-dust">
        Pick as many as you like. We schedule matching experiences first, then
        fill gaps so the week does not loop the same two stops.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {INTERESTS.map((interest) => {
          const selected = state.interests.includes(interest);
          const copy = COPY[interest];
          return (
            <button
              key={interest}
              type="button"
              onClick={() => toggle(interest)}
              className={`rounded-sm border px-5 py-6 text-left transition ${
                selected
                  ? "border-forest bg-forest text-paper"
                  : "border-line bg-sand hover:border-dust"
              }`}
            >
              <span className="font-display text-2xl">{copy.title}</span>
              <span
                className={`mt-2 block text-sm ${
                  selected ? "text-paper/75" : "text-dust"
                }`}
              >
                {copy.hint}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
