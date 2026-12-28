import type { Article } from "./articles";

/** The sections in the header, in order. `path` is the address under a town, or under / for the whole county. */
export const sections = [
  { path: "council", label: "Council", section: "Council" },
  { path: "planning", label: "Planning", section: "Planning" },
  { path: "crime", label: "Crime", section: "Crime" },
  { path: "roads", label: "Travel", section: "Roads" },
  { path: "flooding", label: "Floods", section: "Flooding" },
  { path: "food-hygiene", label: "Food", section: "Food hygiene" },
] as const satisfies { path: string; label: string; section: Article["section"] }[];

export const sectionLabel = (section: Article["section"]) => sections.find((s) => s.section === section)!.label;
