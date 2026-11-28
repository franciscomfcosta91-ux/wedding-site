/**
 * Wedding Day Timeline Generator.
 *
 * Times are stored as minutes from midnight of the wedding day. Values of
 * 1440 and above represent the early hours of the following day.
 */
import { z } from "zod";

export const timeString = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export function parseTime(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime(minutes: number): string {
  const normalised = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(normalised / 60);
  const m = normalised % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

const duration = z.number().int().min(0).max(720);

export const timelineInputSchema = z.object({
  ceremonyStart: timeString,
  ceremonyDuration: duration.min(5),
  travelDuration: duration,
  photoDuration: duration,
  cocktailDuration: duration,
  mealDuration: duration.min(15),
  entertainment: z
    .array(z.object({ label: z.string().trim().min(1).max(80), duration: duration.min(5) }))
    .max(20),
  desiredEnd: timeString,
});
export type TimelineInput = z.infer<typeof timelineInputSchema>;

export type TimelineItemKind =
  | "ceremony"
  | "travel"
  | "cocktail"
  | "photos"
  | "meal"
  | "entertainment"
  | "custom";

export interface TimelineItem {
  id: string;
  kind: TimelineItemKind;
  /** Only used for entertainment/custom items; other kinds are labelled by the UI. */
  label?: string;
  start: number;
  duration: number;
  /** Parallel items may overlap others (e.g. couple photos during the cocktail). */
  parallel?: boolean;
}

export type TimelineIssue =
  | { type: "overlap"; firstId: string; secondId: string; minutes: number }
  | { type: "exceedsEnd"; minutes: number }
  | { type: "photosLongerThanCocktail"; minutes: number }
  | { type: "tooLong" };

export function generateTimeline(input: TimelineInput): TimelineItem[] {
  const items: TimelineItem[] = [];
  let cursor = parseTime(input.ceremonyStart);

  items.push({ id: "ceremony", kind: "ceremony", start: cursor, duration: input.ceremonyDuration });
  cursor += input.ceremonyDuration;

  if (input.travelDuration > 0) {
    items.push({ id: "travel", kind: "travel", start: cursor, duration: input.travelDuration });
    cursor += input.travelDuration;
  }

  if (input.photoDuration > 0) {
    items.push({ id: "photos", kind: "photos", start: cursor, duration: input.photoDuration, parallel: true });
  }
  if (input.cocktailDuration > 0) {
    items.push({ id: "cocktail", kind: "cocktail", start: cursor, duration: input.cocktailDuration });
    cursor += input.cocktailDuration;
  } else if (input.photoDuration > 0) {
    // Without a cocktail reception the photos run on their own.
    items[items.length - 1].parallel = false;
    cursor += input.photoDuration;
  }

  items.push({ id: "meal", kind: "meal", start: cursor, duration: input.mealDuration });
  cursor += input.mealDuration;

  input.entertainment.forEach((e, i) => {
    items.push({ id: `entertainment-${i}`, kind: "entertainment", label: e.label, start: cursor, duration: e.duration });
    cursor += e.duration;
  });

  return items;
}

/** End of the timeline in minutes from midnight of the wedding day. */
export function timelineEnd(items: TimelineItem[]): number {
  return items.reduce((max, i) => Math.max(max, i.start + i.duration), 0);
}

/**
 * Resolve the desired finish time relative to the ceremony: a finish time
 * earlier than the ceremony start means the early hours of the next day.
 */
export function resolveDesiredEnd(ceremonyStart: string, desiredEnd: string): number {
  const start = parseTime(ceremonyStart);
  const end = parseTime(desiredEnd);
  return end <= start ? end + 1440 : end;
}

export function detectIssues(items: TimelineItem[], desiredEnd?: number): TimelineIssue[] {
  const issues: TimelineIssue[] = [];
  const sequential = items.filter((i) => !i.parallel).sort((a, b) => a.start - b.start);

  for (let i = 1; i < sequential.length; i++) {
    const prev = sequential[i - 1];
    const next = sequential[i];
    const prevEnd = prev.start + prev.duration;
    if (next.start < prevEnd) {
      issues.push({ type: "overlap", firstId: prev.id, secondId: next.id, minutes: prevEnd - next.start });
    }
  }

  const photos = items.find((i) => i.kind === "photos" && i.parallel);
  const cocktail = items.find((i) => i.kind === "cocktail");
  if (photos && cocktail && photos.duration > cocktail.duration) {
    issues.push({ type: "photosLongerThanCocktail", minutes: photos.duration - cocktail.duration });
  }

  const end = timelineEnd(items);
  const first = items.reduce((min, i) => Math.min(min, i.start), Number.POSITIVE_INFINITY);
  if (end - first >= 1440) issues.push({ type: "tooLong" });

  if (desiredEnd !== undefined && end > desiredEnd) {
    issues.push({ type: "exceedsEnd", minutes: end - desiredEnd });
  }
  return issues;
}
