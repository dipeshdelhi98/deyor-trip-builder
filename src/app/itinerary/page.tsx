"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatInr, formatLongDate } from "@/lib/format";
import { DURATION_MAP } from "@/lib/itinerary/duration";
import { ITINERARY_KEY } from "@/lib/wizard/state";
import type { GeneratedItinerary } from "@/lib/types";

export default function ItineraryPage() {
  const [itinerary, setItinerary] = useState<GeneratedItinerary | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(ITINERARY_KEY);
      if (raw) setItinerary(JSON.parse(raw));
    } catch {
      setItinerary(null);
    }
  }, []);

  async function downloadPdf() {
    if (!itinerary) return;
    setDownloading(true);
    setError(null);
    try {
      const response = await fetch("/api/itinerary/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itinerary.request),
      });
      if (!response.ok) {
        const json = await response.json().catch(() => null);
        setError((json?.errors ?? ["PDF could not be generated"]).join(" "));
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const slug = itinerary.destination.name
        .split(",")[0]
        .trim()
        .replace(/\s+/g, "-");
      link.href = url;
      link.download = `Deyor-${slug}-itinerary.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download the PDF.");
    } finally {
      setDownloading(false);
    }
  }

  if (!itinerary) {
    return (
      <main className="page-shell py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display gradient-text text-balance text-3xl sm:text-4xl">No itinerary yet</h1>
          <p className="mt-3 text-pretty text-mute">
            Start the guided flow and we will compose a day-wise plan here.
          </p>
          <Link href="/" className="btn-primary mt-8 inline-block w-full sm:w-auto">
            Build my trip
          </Link>
        </div>
      </main>
    );
  }

  const dates = itinerary.request.flexibleDates
    ? "Flexible dates"
    : itinerary.request.departureDate
      ? `${formatLongDate(itinerary.request.departureDate)} onward`
      : "Flexible dates";

  return (
    <div className="min-h-screen">
      <header className="page-shell flex items-center justify-between gap-3 py-5 sm:py-6">
        <Link href="/" className="text-[11px] tracking-[0.28em] uppercase text-mint sm:text-xs sm:tracking-[0.32em]">
          Deyor
        </Link>
        <Link
          href="/"
          className="rounded-full border border-white/12 px-3 py-2 text-[10px] tracking-[0.14em] uppercase text-mute hover:border-mint/40 sm:px-4 sm:text-[11px]"
        >
          Edit trip
        </Link>
      </header>

      <main className="page-shell pb-20 sm:pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] tracking-[0.2em] uppercase text-mint sm:text-xs">Your itinerary</p>
          <h1 className="font-display gradient-text mt-2 text-balance text-3xl sm:text-5xl lg:text-6xl">
            {itinerary.destination.name}
          </h1>
          <p className="mt-3 text-pretty text-base text-mute sm:text-lg">
            Prepared for {itinerary.request.contact.name} · {dates}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2 sm:gap-3">
          <Badge>{DURATION_MAP[itinerary.request.duration].label}</Badge>
          <Badge>
            {itinerary.request.travelers} travelers · {itinerary.request.rooms} rooms
          </Badge>
          <Badge className="capitalize">
            {itinerary.request.travelStyle} · {itinerary.request.tripType}
          </Badge>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={downloadPdf}
            disabled={downloading}
            className="btn-primary w-full sm:w-auto"
          >
            {downloading ? "Preparing PDF…" : "Download PDF"}
          </button>
          {error ? <p className="text-sm text-rose">{error}</p> : null}
        </div>

        <section className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-[1fr_300px] lg:gap-8">
          <div className="space-y-4">
            {itinerary.days.map((day, index) => (
              <article
                key={day.day}
                className="glass step-enter rounded-3xl p-6"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl text-mint sm:text-2xl">Day {day.day}</h2>
                  <p className="text-sm text-mute">
                    {day.date ? formatLongDate(day.date) : "Date flexible"}
                  </p>
                </div>
                <ul className="space-y-4">
                  {day.slots.map((slot) => (
                    <li key={`${day.day}-${slot.period}`}>
                      <p className="text-[11px] tracking-[0.16em] uppercase text-amber">
                        {slot.period}
                      </p>
                      <p className="text-lg">{slot.activity.name}</p>
                      <p className="text-sm capitalize text-mute">
                        {slot.activity.interest}
                        {slot.preferred
                          ? " · matched to your interests"
                          : " · complementary"}
                      </p>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <aside className="glass h-fit rounded-3xl p-5 sm:p-6 lg:sticky lg:top-6">
            <p className="text-xs tracking-[0.18em] uppercase text-mute">Estimate</p>
            <CostRow
              label={`${itinerary.cost.nights} nights stay`}
              value={formatInr(itinerary.cost.lodging)}
            />
            <CostRow
              label="Experiences"
              value={formatInr(itinerary.cost.activities)}
            />
            <div className="mt-4 flex justify-between border-t border-white/10 pt-4 font-medium">
              <span>Total</span>
              <span className="text-mint">{formatInr(itinerary.cost.total)}</span>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-mute">
              Planning estimate only — not a booking confirmation.
            </p>
          </aside>
        </section>
      </main>
    </div>
  );
}

function Badge({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`rounded-full border border-white/12 bg-white/5 px-3 py-1 text-mute ${className}`}
    >
      {children}
    </span>
  );
}

function CostRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-3 flex justify-between text-sm">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
