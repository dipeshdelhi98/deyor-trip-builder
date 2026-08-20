"use client";

type Option<T extends string> = { value: T; label: string; hint?: string };

export function ChoiceGroup<T extends string>({
  legend,
  value,
  onChange,
  options,
}: {
  legend: string;
  value: T;
  onChange: (value: T) => void;
  options: Option<T>[];
}) {
  return (
    <fieldset>
      <legend className="mb-3 w-full text-center text-xs tracking-[0.18em] uppercase text-mute sm:text-left">
        {legend}
      </legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`glass glass-hover rounded-2xl px-4 py-4 text-left ${
                selected ? "selected-glow" : ""
              }`}
            >
              <span className="block font-medium">{option.label}</span>
              {option.hint ? (
                <span className="mt-1 block text-sm text-mute">{option.hint}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Counter({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="glass flex items-center justify-between gap-4 rounded-2xl px-5 py-4">
      <span>{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/5 text-lg transition hover:border-mint/50 disabled:opacity-30"
        >
          −
        </button>
        <span className="w-8 text-center font-display text-xl tabular-nums">
          {value}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/5 text-lg transition hover:border-mint/50 disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  );
}
