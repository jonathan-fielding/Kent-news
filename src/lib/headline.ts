import { area } from "./config";
import type { FloodItem, RiverItem, SourceResult } from "./types";

/** The front page lead. Never claims all is well unless both sources answered. */
export function leadHeadline(floods: SourceResult<FloodItem>, rivers: SourceResult<RiverItem>) {
  const active = floods.items.filter((f) => f.details.level <= 3);
  const top = active.find((f) => f.details.local) ?? active[0];
  if (top) return `${top.details.severity} in force: ${top.title}`;
  if (floods.status === "unavailable") return `What's happening in ${area.name}`;
  const high = rivers.items.filter((r) => r.details.state === "Above usual");
  if (high.length) return `${high[0].title} is above its usual level, with no flood warnings in ${area.county}`;
  if (rivers.status === "unavailable") return `No flood warnings in force in ${area.county}`;
  return `No flood warnings in ${area.county}, and no river gauge near ${area.name} is reading high`;
}
