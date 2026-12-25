export type SourceId = "ashford-committees" | "ea-floods" | "ea-rivers" | "food-hygiene" | "police-data" | "road-closures";

/** East and south of the town centre, in units of 10 m. */
export type Point = [x: number, y: number];

/** Columns every item shares. This is the shape of the future `items` table. */
type Base = {
  id: string;
  source: SourceId;
  area: string;
  /** ISO date or date-time. */
  date: string;
  title: string;
  link: string;
  licence: string;
};

export type MeetingItem = Base & {
  type: "meeting";
  details: {
    document: "Agenda" | "Minutes" | "Decision" | "Update";
    committee: string;
    /** YYYY-MM-DD, when the title gives it. */
    meetingDate: string | null;
  };
};

export type FloodItem = Base & {
  type: "flood";
  details: {
    /** 1 severe warning, 2 warning, 3 alert, 4 no longer in force. */
    level: number;
    severity: string;
    water: string;
    /** Whether the notice mentions one of the area's own waters or places. */
    local: boolean;
  };
};

export type RiverItem = Base & {
  type: "river";
  details: {
    river: string;
    place: string;
    /** Metres on the gauge's own scale. */
    level: number;
    typicalLow: number;
    typicalHigh: number;
    state: "Below usual" | "Usual" | "Above usual";
  };
};

export type HygieneItem = Base & {
  type: "hygiene";
  details: {
    business: string;
    kind: string;
    locality: string;
    rating: string;
    /** Points for each part of the inspection, fewer being better. Not in our saved copy. */
    scores?: { hygiene: number; structural: number; management: number };
    /** Inspected again, with the new rating not published yet. */
    newRatingPending?: boolean;
  };
};

export type CrimeItem = Base & {
  type: "crime";
  details: {
    /** YYYY-MM */
    month: string;
    total: number;
    previousTotal: number | null;
    categories: { name: string; count: number }[];
  };
};

export type ClosureItem = Base & {
  type: "closure";
  details: {
    /** Stretch of road, when the title doesn't give it. */
    where: string;
    times: { from: string; to: string }[];
    /** A closed carriageway or slip road. False for closed lanes and other works. */
    closed: boolean;
    /** Lines on the map, in the units of src/lib/map.ts. */
    lines: Point[][];
  };
};

export type Item = MeetingItem | FloodItem | RiverItem | HygieneItem | CrimeItem | ClosureItem;

export type SourceResult<T extends Item = Item> = {
  source: SourceId;
  /** "saved" means the check failed and these are the last items saved in data/. */
  status: "live" | "saved" | "sample" | "unavailable";
  checkedAt: string;
  items: T[];
  /** Totals over everything the source holds, beyond the items kept. */
  counts?: Record<string, number>;
};
