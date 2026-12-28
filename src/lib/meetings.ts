import type { MeetingItem } from "./types";

/** Meetings are dated by day, so one held today still counts as upcoming. */
export const isUpcoming = (m: MeetingItem, now: string) => m.details.document === "Meeting" && m.date >= now.slice(0, 10);
