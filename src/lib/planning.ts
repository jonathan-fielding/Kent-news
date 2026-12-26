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
  /** Postcode district only. */
  district: string;
  /** A single point, not the site's boundary. */
  location: { lat: number; lng: number } | null;
  /** The council's page, or PlanIt's if it has none. */
  link: string;
};

/** What is drawn around a site, in metres east and south of it. */
export type SiteMap = {
  lat: number;
  lng: number;
  /** SVG paths. */
  green: string;
  water: string;
  streams: string;
  buildings: string;
  lanes: string;
  roads: string;
  rail: string;
  streets: { name: string; x: number; y: number }[];
  /** Schools, surgeries and parks, nearest first. */
  places: { name: string; kind: string; x: number; y: number; metres: number }[];
};

/** Half the width and height of a site map, in metres. */
export const HALF_WIDTH = 500;
export const HALF_HEIGHT = 375;

export const applicationSlug = ({ id }: Pick<Application, "id">) => id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const applicationPath = (town: string, a: Pick<Application, "id">) => `/${town}/planning/${applicationSlug(a)}`;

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

export function headlineOf(a: Application) {
  const lead = a.state === "Permitted" || a.state === "Conditions" ? "Approved" : a.state === "Rejected" ? "Refused" : a.state === "Withdrawn" ? "Withdrawn" : "Plans submitted";
  return `${lead}: ${summaryOf(a)}`;
}

/** The day of the latest thing that happened to it. */
export const newsDate = (a: Application) => a.decided ?? a.received;
