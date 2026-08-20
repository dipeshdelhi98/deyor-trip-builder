import type { DurationBucket } from "@/lib/types";

export const DURATION_MAP: Record<
  DurationBucket,
  { days: number; nights: number; label: string }
> = {
  "3-5": { days: 4, nights: 3, label: "4 days / 3 nights" },
  "5-7": { days: 6, nights: 5, label: "6 days / 5 nights" },
  "7-9": { days: 8, nights: 7, label: "8 days / 7 nights" },
  "10+": { days: 10, nights: 9, label: "10 days / 9 nights" },
};

export function resolveDuration(duration: DurationBucket) {
  return DURATION_MAP[duration];
}
