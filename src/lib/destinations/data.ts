import type { Destination } from "@/lib/types";

export const destinations: Destination[] = [
  {
    id: 1,
    name: "Bali, Indonesia",
    region: "Indonesia",
    tagline: "Temples, terraces, and volcano mornings",
    pricePerNight: 4500,
    activities: [
      { name: "Sunrise trek at Mount Batur", interest: "adventure", estimatedCost: 3200 },
      { name: "White-water rafting, Ayung River", interest: "adventure", estimatedCost: 2800 },
      { name: "Ubud rice terrace walk", interest: "leisure", estimatedCost: 900 },
      { name: "Beach club day, Seminyak", interest: "leisure", estimatedCost: 2500 },
      { name: "Tanah Lot Temple visit", interest: "culture", estimatedCost: 1200 },
      { name: "Traditional Balinese cooking class", interest: "culture", estimatedCost: 2200 },
      { name: "Uluwatu cliff & Kecak dance show", interest: "attractions", estimatedCost: 1800 },
      { name: "Snorkel at Nusa Penida", interest: "adventure", estimatedCost: 4500 },
      { name: "Spa afternoon in Ubud", interest: "leisure", estimatedCost: 2000 },
      { name: "Tirta Empul water temple", interest: "culture", estimatedCost: 1100 },
      { name: "Tegalalang swing & viewpoints", interest: "attractions", estimatedCost: 1500 },
    ],
  },
  {
    id: 2,
    name: "Coorg, Karnataka",
    region: "India",
    tagline: "Coffee hills, monasteries, and mist",
    pricePerNight: 3500,
    activities: [
      { name: "Trek to Tadiandamol Peak", interest: "adventure", estimatedCost: 1800 },
      { name: "Coffee plantation walk", interest: "leisure", estimatedCost: 800 },
      { name: "Abbey Falls visit", interest: "attractions", estimatedCost: 600 },
      { name: "Namdroling Monastery visit", interest: "culture", estimatedCost: 500 },
      { name: "River rafting at Barapole", interest: "adventure", estimatedCost: 2200 },
      { name: "Raja's Seat sunset", interest: "leisure", estimatedCost: 400 },
      { name: "Madikeri Fort & palace museum", interest: "culture", estimatedCost: 500 },
      { name: "Dubare elephant camp riverside", interest: "attractions", estimatedCost: 1500 },
      { name: "Mandalpatti jeep viewpoint", interest: "adventure", estimatedCost: 1600 },
      { name: "Honey & spice village tasting", interest: "leisure", estimatedCost: 900 },
    ],
  },
  {
    id: 3,
    name: "Goa",
    region: "India",
    tagline: "Forts, churches, and the Arabian Sea",
    pricePerNight: 5000,
    activities: [
      { name: "Scuba diving at Grande Island", interest: "adventure", estimatedCost: 5500 },
      { name: "Sunset cruise on the Mandovi", interest: "leisure", estimatedCost: 1800 },
      { name: "Old Goa churches walk", interest: "culture", estimatedCost: 700 },
      { name: "Fort Aguada visit", interest: "attractions", estimatedCost: 600 },
      { name: "Beach hopping — Anjuna to Vagator", interest: "leisure", estimatedCost: 1200 },
      { name: "Dudhsagar waterfall trek", interest: "adventure", estimatedCost: 2800 },
      { name: "Fontainhas Latin Quarter stroll", interest: "culture", estimatedCost: 800 },
      { name: "Chapora Fort viewpoint", interest: "attractions", estimatedCost: 400 },
      { name: "Spice plantation lunch", interest: "leisure", estimatedCost: 1500 },
      { name: "Kayak through backwaters", interest: "adventure", estimatedCost: 2000 },
    ],
  },
];

export function getDestinationById(id: number): Destination | undefined {
  return destinations.find((d) => d.id === id);
}
