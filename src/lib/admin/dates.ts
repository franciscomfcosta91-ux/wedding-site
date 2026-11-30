/** Content not reviewed for this long is flagged on the dashboard. */
export const REVIEW_AFTER_DAYS = 90;

export function reviewCutoffIso(now: Date = new Date()): string {
  return new Date(now.getTime() - REVIEW_AFTER_DAYS * 86_400_000).toISOString();
}
