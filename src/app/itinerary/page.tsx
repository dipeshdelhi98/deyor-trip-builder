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
      <main className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="font-display text-4xl text-forest">No itinerary yet</h1>
        <p className="mt-3 text-dust">
          Start the guided flow and we will compose a day-wise plan here.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block bg-forest px-5 py-3 text-sm tracking-[0.16em] uppercase text-paper"
        >
          Build my trip
        </Link>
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
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-xs tracking-[0.28em] uppercase text-dust">
          Deyor
        </Link>
        <Link href="/" className="text-xs tracking-[0.14em] uppercase text-dust">
          Edit trip
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-24">
        <p className="text-xs tracking-[0.2em] uppercase text-clay">
          Your itinerary
        </p>
        <h1 className="font-display mt-2 text-4xl text-forest sm:text-6xl">
          {itinerary.destination.name}
        </h1>
        <p className="mt-3 text-lg text-dust">
          Prepared for {itinerary.request.contact.name} · {dates}
        </p>

        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <Badge>
            {DURATION_MAP[itinerary.request.duration].label}
          </Badge>
          <Badge>
            {itinerary.request.travelers} travelers · {itinerary.request.rooms}{" "}
            rooms
          </Badge>
          <Badge className="capitalize">
            {itinerary.request.travelStyle} · {itinerary.request.tripType}
          </Badge>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={downloadPdf}
            disabled={downloading}
            className="bg-clay px-6 py-3 text-sm tracking-[0.16em] uppercase text-paper disabled:opacity-60"
          >
            {downloading ? "Preparing PDF…" : "Download PDF"}
          </button>
          {error ? <p className="text-sm text-clay">{error}</p> : null}
        </div>

        <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_280px]">
          <div className="space-y-8">
            {itinerary.days.map((day) => (
              <article
                key={day.day}
                className="border-t border-line pt-6"
              >
                <div className="mb-4 flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-2xl text-forest">
                    Day {day.day}
                  </h2>
                  <p className="text-sm text-dust">
                    {day.date ? formatLongDate(day.date) : "Date flexible"}
                  </p>
                </div>
                <ul className="space-y-4">
                  {day.slots.map((slot) => (
                    <li key={`${day.day}-${slot.period}`}>
                      <p className="text-[11px] tracking-[0.16em] uppercase text-clay">
                        {slot.period}
                      </p>
                      <p className="text-lg">{slot.activity.name}</p>
                      <p className="text-sm capitalize text-dust">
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

          <aside className="h-fit border border-line bg-sand p-5">
            <p className="text-xs tracking-[0.18em] uppercase text-dust">
              Estimate
            </p>
            <CostRow
              label={`${itinerary.cost.nights} nights stay`}
              value={formatInr(itinerary.cost.lodging)}
            />
            <CostRow
              label="Experiences"
              value={formatInr(itinerary.cost.activities)}
            />
            <div className="mt-4 flex justify-between border-t border-forest pt-4 font-medium">
              <span>Total</span>
              <span>{formatInr(itinerary.cost.total)}</span>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-dust">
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
      className={`border border-line bg-sand px-3 py-1 text-dust ${className}`}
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
