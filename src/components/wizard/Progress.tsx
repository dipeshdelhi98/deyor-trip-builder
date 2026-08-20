"use client";

type StepDef = { id: number; label: string };

const STEPS: StepDef[] = [
  { id: 1, label: "Basics" },
  { id: 2, label: "People" },
  { id: 3, label: "Interests" },
  { id: 4, label: "Dates" },
  { id: 5, label: "Review" },
];

export function Progress({ current }: { current: number }) {
  return (
    <ol className="grid grid-cols-5 gap-2">
      {STEPS.map((step) => {
        const done = current > step.id;
        const active = current === step.id;
        return (
          <li key={step.id} className="min-w-0">
            <div
              className={`h-1 rounded-full ${
                done || active ? "bg-clay" : "bg-line"
              }`}
            />
            <p
              className={`mt-2 truncate text-[11px] tracking-[0.14em] uppercase ${
                active ? "text-ink" : "text-dust"
              }`}
            >
              {String(step.id).padStart(2, "0")} {step.label}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
