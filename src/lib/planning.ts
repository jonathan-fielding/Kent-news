/** Safe for client components: nothing here reads files. */

/** One Medium or Large application, as saved in data/<town>/planning/applications.json. */
export type Application = {
  /** The council's reference. */
  id: string;
  description: string;
  /** The council's name for the type, such as "Full planning permission". */
  kind: string;
  size: "Medium" | "Large";
  /** PlanIt's summary of where it has got to. */
  state: string;
  /** YYYY-MM-DD */
  received: string;
  decided: string | null;
  /** The last day for comments, when the council gives one. */
  commentsBy: string | null;
  homes: number | null;
  /** The site's address as the council writes it, without the postcode. */
  address: string;
  /** Postcode district only. */
  district: string;
  /**
   * A single point, not the site's boundary. `exact` is the council's own grid reference. Otherwise it is only the
   * middle of the site's postcode, which can be some way off.
   */
  location: { lat: number; lng: number; exact: boolean } | null;
  /** The council's page, or PlanIt's if it has none. */
  link: string;
};

/** What is around a site, only looked up where the position is the council's own. */
export type Nearby = {
  lat: number;
  lng: number;
  streets: string[];
  /** Schools, surgeries and parks, nearest first. x and y are metres east and south of the site. */
  places: { name: string; kind: string; x: number; y: number; metres: number }[];
};

export const applicationSlug = ({ id }: Pick<Application, "id">) => id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const states: Record<string, string> = {
  Undecided: "Waiting for a decision",
  Permitted: "Approved",
  Conditions: "Approved with conditions",
  Rejected: "Refused",
  Withdrawn: "Withdrawn",
  Referred: "Referred",
};
export const stateName = (state: string) => states[state] ?? "Status not given";
export const isWaiting = (a: Application) => a.state === "Undecided";

/** The first part of the description, short enough for a headline. */
export function summaryOf({ description }: Application, max = 80) {
  const plain = description.replace(/\s+/g, " ").trim().replace(/\.$/, "")
    // The usual openings, which would fill a headline before it said anything.
    .replace(/^(reserved matters )?application for (the )?approval of [^.]*?\b(scale|access)( \([^)]*\))? (for|of) (up to )?/i, (match) => `Detailed design for ${/up to $/i.test(match) ? "up to " : ""}`)
    .replace(/^(outline |full )?(planning )?application for (the )?/i, "");
  const text = plain.charAt(0).toUpperCase() + plain.slice(1);
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max)).replace(/[,;:(]+$/, "")}…`;
}

export function decisionWord({ state }: Application) {
  return state === "Permitted" || state === "Conditions" ? "Approved" : state === "Rejected" ? "Refused" : state === "Withdrawn" ? "Withdrawn" : null;
}
