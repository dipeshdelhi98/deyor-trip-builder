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
      <legend className="mb-3 text-xs tracking-[0.18em] uppercase text-dust">
        {legend}
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-sm border px-4 py-3 text-left transition ${
                selected
                  ? "border-forest bg-forest text-paper"
                  : "border-line bg-paper hover:border-dust"
              }`}
            >
              <span className="block font-medium">{option.label}</span>
              {option.hint ? (
                <span
                  className={`mt-1 block text-sm ${
                    selected ? "text-paper/75" : "text-dust"
                  }`}
                >
                  {option.hint}
                </span>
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
    <div className="flex items-center justify-between gap-4 border border-line bg-sand px-4 py-3">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid h-8 w-8 place-items-center border border-line bg-paper disabled:opacity-30"
        >
          −
        </button>
        <span className="w-6 text-center font-medium tabular-nums">{value}</span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid h-8 w-8 place-items-center border border-line bg-paper disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  );
}
