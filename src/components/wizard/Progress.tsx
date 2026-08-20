"use client";

type StepDef = { id: number; label: string };

const STEPS: StepDef[] = [
  { id: 1, label: "Basics" },
  { id: 2, label: "People" },
  { id: 3, label: "Interests" },
  { id: 4, label: "Dates" },
  { id: 5, label: "Review" },
];

export function Progress({
  current,
  onJump,
}: {
  current: number;
  onJump: (step: number) => void;
}) {
  return (
    <ol className="grid grid-cols-5 gap-2">
      {STEPS.map((step) => {
        const done = current > step.id;
        const active = current === step.id;
        return (
          <li key={step.id} className="min-w-0">
            <button
              type="button"
              onClick={() => onJump(step.id)}
              disabled={step.id > current}
              className="w-full text-left disabled:cursor-not-allowed"
            >
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    active
                      ? "w-full bg-gradient-to-r from-mint to-violet"
                      : done
                        ? "w-full bg-mint/80"
                        : "w-0"
                  }`}
                />
              </div>
              <p
                className={`mt-2 truncate text-[11px] tracking-[0.14em] uppercase ${
                  active ? "text-ink" : done ? "text-mint" : "text-mute"
                }`}
              >
                {String(step.id).padStart(2, "0")} {step.label}
              </p>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
