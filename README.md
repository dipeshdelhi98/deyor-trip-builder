# Deyor — Build My Trip

A guided 5-step itinerary builder: pick a destination and preferences, generate a day-wise plan, download a designed PDF. Built as the Deyor full-stack take-home.

Live flow: **Trip basics → Travelers → Interests → Duration → Review** → on-screen itinerary → **Download PDF**.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test        # itinerary logic + validation
npm run build   # production build (webpack — Turbopack hits a Windows junction bug with @react-pdf/renderer)
```

### Deploy (Vercel)

1. Push this repo to GitHub
2. Import the project in Vercel (Next.js defaults)
3. Deploy — no env vars required

## How it works

- Wizard state lives in `sessionStorage` so a Vercel serverless instance does not need to remember the draft.
- `POST /api/itinerary` validates the full payload and returns a generated itinerary.
- `POST /api/itinerary/pdf` runs the same engine and streams a real PDF (`@react-pdf/renderer`), not a screenshot or print-to-PDF.
- Generation is a pure function in `src/lib/itinerary/generate.ts`: preferred (interest-matched) activities are used first without repeats; complementary activities fill remaining slots; lodging is `pricePerNight × nights`; activity cost is charged **per occurrence**.

## Assumptions

- Duration buckets map to a single concrete length:
  - 3–5 days → **4 days / 3 nights**
  - 5–7 days → **6 days / 5 nights**
  - 7–9 days → **8 days / 7 nights**
  - 10+ days → **10 days / 9 nights**
- Sample destinations from the brief are kept and expanded with extra tagged activities and flat `estimatedCost` values so longer trips have something real to schedule.
- Phone numbers are Indian 10-digit mobiles, optional `+91`.
- Solo style locks the party to 1 traveler.
- No database: destinations are a module, trips are not persisted server-side. The `getDestinationById` / generate / validate split is the seam where a store would go.

## AI tools

**Tool:** Cursor (Grok 4.6) for scaffolding, itinerary logic, UI, PDF, and tests.

**How much was generated:** Most of the file tree was drafted by the assistant. I still specified the product constraints (stateless APIs for Vercel, duration → nights mapping, preferred-then-fill scheduling, PDF as a real document). The itinerary distributor and validation rules were reviewed and tightened after the first pass — that is the part that would be easy to ship as a naive “repeat two activities” loop.

### A bug the AI got wrong

Two real ones, both caught by running the app rather than trusting the first draft:

1. **PDF fonts.** The first PDF implementation registered Times with `src: "Times-Roman"`. `@react-pdf/renderer` treats `src` as a font *file URL*, not a built-in family name, so the PDF route would throw at render even though the React tree looked fine. Built-in families (`Times-Roman`, `Times-Bold`, `Times-Italic`) need no `Font.register`. I removed the registration after checking the react-pdf font API.

2. **Next 16 Turbopack on Windows.** `next build` compiled, then paniced creating a junction under `.next/node_modules/@react-pdf/renderer` (`Access is denied`). Switching the build script to `next build --webpack` produced a clean production build. Vercel (Linux) may not hit this; the webpack flag keeps local and CI consistent.

A smaller tooling miss: `create-next-app` refused this folder because `Detor Trip Assignment` is not a valid npm package name. The app was scaffolded by hand with `"name": "deyor-trip-builder"`.

## Production considerations

Three things I would change before this was a real customer product:

1. **Persist trips** — store wizard submissions and generated itineraries in Postgres (or similar), keyed by a trip id. Serverless memory and `sessionStorage` are fine for a demo; they are not fine for “email me this itinerary tomorrow.”
2. **Rate-limit PDF generation** — rendering PDF is CPU-heavy. Put a per-IP limit on `POST /api/itinerary/pdf` and consider a queue if volume grows.
3. **Treat contact details as PII** — name and phone currently ride in the JSON body with no auth. Before production: TLS-only, short-lived trip tokens, no logging of phone numbers, and a retention policy. Add error tracking (e.g. Sentry) on generate/PDF failures.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/destinations` | Destination cards for step 1 |
| POST | `/api/itinerary` | Validate + generate itinerary JSON |
| POST | `/api/itinerary/pdf` | Same payload, PDF attachment |
