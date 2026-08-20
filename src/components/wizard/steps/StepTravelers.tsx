"use client";

import { Counter } from "@/components/wizard/Fields";
import type { WizardState } from "@/lib/wizard/state";

export function StepTravelers({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
}) {
  const capacity = state.rooms * state.adultsPerRoom;
  const fits = capacity >= state.travelers;
  const solo = state.travelStyle === "solo";

  return (
    <div className="space-y-6">
      <p className="mx-auto max-w-xl text-center text-pretty text-mute sm:mx-0 sm:text-left">
        We use this only to size rooms and the cost sketch — not to lock a hotel.
      </p>
      <Counter
        label="Travelers"
        value={state.travelers}
        min={solo ? 1 : 1}
        max={solo ? 1 : 20}
        onChange={(travelers) => onChange({ travelers })}
      />
      <Counter
        label="Rooms"
        value={state.rooms}
        min={1}
        max={10}
        onChange={(rooms) => onChange({ rooms })}
      />
      <Counter
        label="Adults per room"
        value={state.adultsPerRoom}
        min={1}
        max={6}
        onChange={(adultsPerRoom) => onChange({ adultsPerRoom })}
      />
      <p className={`text-sm ${fits ? "text-mint" : "text-rose"}`}>
        {fits
          ? `Capacity ${capacity} — enough for ${state.travelers} traveler${
              state.travelers === 1 ? "" : "s"
            }.`
          : `Capacity ${capacity} is short. Add a room or raise adults per room.`}
      </p>
    </div>
  );
}
