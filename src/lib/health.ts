import { sourceOf } from "./config";
import type { SourceResult } from "./types";

export type Health = { label: "Working" | "Quiet for too long" | "Failing" | "Failing, showing saved data" | "Sample data"; ok: boolean; newest: string | null };

/** Catches the silent failure: a source that answers but has stopped updating. */
export function healthOf(result: SourceResult, now: string): Health {
  const newest = result.items.reduce<string | null>((max, i) => (!max || Date.parse(i.date) > Date.parse(max) ? i.date : max), null);
  if (result.status === "unavailable") return { label: "Failing", ok: false, newest };
  if (result.status === "saved") return { label: "Failing, showing saved data", ok: false, newest };
  if (result.status === "sample") return { label: "Sample data", ok: false, newest };
  const limit = sourceOf(result.source, result.area).quietAfterDays;
  // No items at all counts as quiet, unless silence is normal for the source.
  const age = newest ? (Date.parse(now) - Date.parse(newest)) / 86_400_000 : Infinity;
  if (limit !== null && age > limit) return { label: "Quiet for too long", ok: false, newest };
  return { label: "Working", ok: true, newest };
}
