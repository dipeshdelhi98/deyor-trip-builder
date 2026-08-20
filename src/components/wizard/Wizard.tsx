"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Progress } from "@/components/wizard/Progress";
import { StepBasics } from "@/components/wizard/steps/StepBasics";
import { StepDuration } from "@/components/wizard/steps/StepDuration";
import { StepInterests } from "@/components/wizard/steps/StepInterests";
import { StepReview } from "@/components/wizard/steps/StepReview";
import { StepTravelers } from "@/components/wizard/steps/StepTravelers";
import { isValidPhone } from "@/lib/itinerary/validate";
import {
  ITINERARY_KEY,
  defaultWizardState,
  loadWizard,
  saveWizard,
  toTripRequest,
  type WizardState,
} from "@/lib/wizard/state";
import type { GeneratedItinerary } from "@/lib/types";

type DestinationCard = {
  id: number;
  name: string;
  region: string;
  tagline: string;
  pricePerNight: number;
};

const TITLES = [
  "Where are we going?",
  "Who is travelling?",
  "What should the days feel like?",
  "How long do you have?",
  "One last look",
];

function todayYmd() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function stepError(step: number, state: WizardState): string | null {
  if (step === 1 && state.destinationId === null) {
    return "Choose a destination to continue.";
  }
  if (step === 2 && state.rooms * state.adultsPerRoom < state.travelers) {
    return "Rooms cannot fit everyone yet.";
  }
  if (step === 2 && state.travelStyle === "solo" && state.travelers !== 1) {
    return "Solo trips are for one traveler.";
  }
  if (step === 3 && state.interests.length === 0) {
    return "Pick at least one interest.";
  }
  if (step === 4 && !state.flexibleDates) {
    if (!state.departureDate) return "Add a departure date, or mark dates as flexible.";
    if (state.departureDate < todayYmd()) return "Departure cannot be in the past.";
  }
  if (step === 5) {
    if (state.contactName.trim().length < 2) return "Add your name.";
    if (!isValidPhone(state.contactPhone)) {
      return "Enter a valid 10-digit Indian mobile number.";
    }
  }
  return null;
}

export function Wizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [state, setState] = useState<WizardState>(defaultWizardState);
  const [destinations, setDestinations] = useState<DestinationCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(loadWizard());
    setReady(true);
  }, []);

  useEffect(() => {
    fetch("/api/destinations")
      .then((res) => res.json())
      .then((payload) => setDestinations(payload.destinations ?? []))
      .catch(() => setDestinations([]));
  }, []);

  useEffect(() => {
    if (ready) saveWizard(state);
  }, [state, ready]);

  const destinationName = useMemo(
    () => destinations.find((d) => d.id === state.destinationId)?.name ?? "—",
    [destinations, state.destinationId],
  );

  function patch(next: Partial<WizardState>) {
    setError(null);
    setState((current) => ({ ...current, ...next }));
  }

  async function goNext() {
    const message = stepError(step, state);
    if (message) {
      setError(message);
      return;
    }

    if (step < 5) {
      setStep((current) => current + 1);
      return;
    }

    const payload = toTripRequest(state);
    if (!payload) {
      setError("Choose a destination to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok) {
        setError((json.errors ?? ["Could not generate itinerary"]).join(" "));
        return;
      }
      sessionStorage.setItem(
        ITINERARY_KEY,
        JSON.stringify(json.itinerary as GeneratedItinerary),
      );
      router.push("/itinerary");
    } catch {
      setError("Network error — try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="page-shell flex items-center justify-between gap-3 py-5 sm:py-6">
        <p className="text-[11px] tracking-[0.28em] uppercase text-mint sm:text-xs sm:tracking-[0.32em]">
          Deyor
        </p>
        <p className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] tracking-[0.14em] uppercase text-mute sm:text-[11px] sm:tracking-[0.16em]">
          Step {step} / 5
        </p>
      </header>

      <main className="page-shell pb-24 sm:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] tracking-[0.22em] uppercase text-mute sm:text-xs">
            Build my trip
          </p>
          <h1 className="font-display gradient-text mt-3 text-balance text-[1.85rem] leading-[1.12] font-semibold sm:text-5xl lg:text-6xl">
            {TITLES[step - 1]}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-sm text-mute sm:text-base">
            Five taps. A living itinerary. A PDF you can actually hand someone.
          </p>
        </div>

        <div className="mt-8 mb-8 sm:mt-10 sm:mb-10">
          <Progress
            current={step}
            onJump={(next) => {
              setError(null);
              setStep(next);
            }}
          />
        </div>

        {!ready ? (
          <p className="text-mute">Loading your draft…</p>
        ) : (
          <>
            <div key={step} className="step-enter">
              {step === 1 ? (
                <StepBasics
                  state={state}
                  destinations={destinations}
                  onChange={patch}
                />
              ) : null}
              {step === 2 ? (
                <StepTravelers state={state} onChange={patch} />
              ) : null}
              {step === 3 ? (
                <StepInterests state={state} onChange={patch} />
              ) : null}
              {step === 4 ? (
                <StepDuration state={state} onChange={patch} />
              ) : null}
              {step === 5 ? (
                <StepReview
                  state={state}
                  destinationName={destinationName}
                  error={null}
                  onChange={patch}
                />
              ) : null}
            </div>

            {error ? (
              <p className="shake mt-6 text-sm text-rose">{error}</p>
            ) : null}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep((current) => Math.max(1, current - 1));
                }}
                disabled={step === 1}
                className="w-full rounded-full border border-white/12 px-5 py-3 text-center text-sm tracking-[0.12em] uppercase text-mute transition hover:border-white/30 disabled:opacity-30 sm:w-auto"
              >
                Back
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={submitting}
                className="btn-primary w-full sm:w-auto"
              >
                {step === 5
                  ? submitting
                    ? "Composing…"
                    : "Generate itinerary"
                  : "Continue"}
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
