import type { SourceId } from "./types";

export const site = { name: "Kent Pulse", county: "Kent" };

type Link = { name: string; url: string };

/** Everything specific to one town. */
export type Area = {
  /** Used in addresses, in data/<slug> and in src/lib/maps/<slug>.json. */
  slug: string;
  name: string;
  county: string;
  centre: "town centre" | "city centre";
  /** What the council's own area is called. */
  council: "borough" | "district";
  lat: number;
  lng: number;
  /** The council's name on the Food Standards Agency's list. */
  hygieneAuthority: string;
  /** Office for National Statistics code for the council's area. */
  onsCode: string;
  /** How far from the centre to list closures on major roads. */
  roadsKm: number;
  /** Examples for readers. */
  majorRoads: string;
  committees: {
    source: SourceId;
    publisher: string;
    url: string;
    /** Modern.gov lists each paper as it is published. Qualigraf lists meetings, with no publishing dates. */
    system: "modern.gov" | "qualigraf";
    feed: string;
    quietAfterDays: number;
  };
  councilLinks: Link[];
  councilNews: string;
  /** Words that mark a county flood notice as local. */
  floodTerms: string[];
};

export const areas: Area[] = [
  {
    slug: "ashford",
    name: "Ashford",
    county: "Kent",
    centre: "town centre",
    council: "borough",
    lat: 51.1465,
    lng: 0.875,
    hygieneAuthority: "Ashford",
    onsCode: "E07000105",
    roadsKm: 20,
    majorRoads: "the M20 and A2070",
    committees: {
      source: "ashford-committees",
      publisher: "Ashford Borough Council",
      url: "https://ashford.moderngov.co.uk/",
      system: "modern.gov",
      feed: "https://ashford.moderngov.co.uk/mgRss.aspx?XXR=0",
      quietAfterDays: 14,
    },
    councilLinks: [
      { name: "Meetings calendar", url: "https://ashford.moderngov.co.uk/mgCalendarMonthView.aspx" },
      { name: "Planning register", url: "https://abcportal.ashford.gov.uk/pr/s/register-view?c__r=Arcus_BE_Public_Register" },
    ],
    councilNews: "https://www.ashford.gov.uk/news",
    floodTerms: ["ashford", "stour", "beult", "tenterden", "wye", "aldington"],
  },
  {
    slug: "canterbury",
    name: "Canterbury",
    county: "Kent",
    centre: "city centre",
    council: "district",
    lat: 51.279,
    lng: 1.08,
    hygieneAuthority: "Canterbury City",
    onsCode: "E07000106",
    roadsKm: 20,
    majorRoads: "the M2 and A2",
    committees: {
      source: "canterbury-committees",
      publisher: "Canterbury City Council",
      url: "https://canterbury.qualigraf.co.uk/app/public/agenda",
      system: "qualigraf",
      feed: "https://canterbury.qualigraf.co.uk/vji/public/agenda/agendaview/action=datalist",
      // Few meetings are held in August.
      quietAfterDays: 45,
    },
    councilLinks: [
      { name: "Meetings calendar", url: "https://canterbury.qualigraf.co.uk/app/public/calendar" },
      { name: "Council decisions", url: "https://canterbury.qualigraf.co.uk/app/public/raadsbesluit" },
      { name: "Planning applications", url: "https://www.canterbury.gov.uk/planning-and-building/search-and-comment-planning-applications" },
    ],
    councilNews: "https://news.canterbury.gov.uk/",
    // Not "stour" alone: that also marks notices for the rivers above Ashford.
    floodTerms: [
      "canterbury", "fordwich", "sturry", "chartham", "littlebourne", "little stour", "lower river stour", "nailbourne", "grove ferry",
      "stodmarsh", "chislet", "whitstable", "seasalter", "herne bay", "reculver", "swalecliffe", "plenty brook", "west brook", "gorrell",
      "groundwater flooding in east kent",
    ],
  },
];

export const findArea = (slug: string) => areas.find((a) => a.slug === slug);

export type SourceConfig = {
  id: SourceId;
  name: string;
  publisher: string;
  covers: string;
  url: string;
  licence: string;
  refresh: string;
  /** Newest item older than this many days is suspicious. Null: silence is normal. */
  quietAfterDays: number | null;
};

const OGL = "Open Government Licence v3.0";

/** Also used where no town applies. */
export const hygieneSource = { publisher: "Food Standards Agency", url: "https://ratings.food.gov.uk/" };

const committees = ({ committees: c }: Area): SourceConfig => ({
  id: c.source,
  name: c.system === "modern.gov" ? "Committee papers" : "Council meetings",
  publisher: c.publisher,
  covers: c.system === "modern.gov" ? "Agendas, minutes and decisions" : "Meetings with a published agenda",
  url: c.url,
  licence: "Title and link only",
  refresh: "Every hour",
  quietAfterDays: c.quietAfterDays,
});

/** Where one town's data comes from. */
export function sourceOf(id: SourceId, area: Area): SourceConfig {
  switch (id) {
    case "ashford-committees":
    case "canterbury-committees":
      return committees(area);
    case "ea-floods":
      return {
        id,
        name: "Flood warnings",
        publisher: "Environment Agency",
        covers: `Alerts and warnings across ${area.county}`,
        url: "https://environment.data.gov.uk/flood-monitoring/doc/reference",
        licence: OGL,
        refresh: "Every 15 minutes",
        quietAfterDays: null,
      };
    case "ea-rivers":
      return {
        id,
        name: "River levels",
        publisher: "Environment Agency",
        covers: `Gauges within 10 km of ${area.name}`,
        url: "https://check-for-flooding.service.gov.uk/river-and-sea-levels",
        licence: OGL,
        refresh: "Every 15 minutes",
        quietAfterDays: 1,
      };
    case "food-hygiene":
      return {
        id,
        name: "Food hygiene ratings",
        ...hygieneSource,
        covers: `Every rated business in the ${area.council}`,
        licence: OGL,
        refresh: "Every day",
        quietAfterDays: 30,
      };
    case "police-data":
      return {
        id,
        name: "Street-level crime",
        publisher: "data.police.uk",
        covers: `Monthly totals within a mile of the ${area.centre}`,
        url: "https://data.police.uk/",
        licence: OGL,
        refresh: "Every day (published monthly)",
        quietAfterDays: 120,
      };
    case "road-closures":
      return {
        id,
        name: "Planned road closures",
        publisher: "National Highways",
        covers: `Closures on motorways and major A roads within ${area.roadsKm} km of ${area.name}, two weeks ahead`,
        url: "https://developer.data.nationalhighways.co.uk/",
        licence: "National Highways licence, based on the Open Government Licence",
        refresh: "Every hour",
        quietAfterDays: null,
      };
  }
}

/** Published once or twice a year, so read from data/ and never checked live. */
export const collisionSource = {
  name: "Road collisions",
  publisher: "Department for Transport",
  covers: (area: Area) => `Collisions in the ${area.council} that injured someone`,
  url: "https://www.gov.uk/government/statistical-data-sets/road-safety-open-data",
  licence: OGL,
  refresh: "Every year, with early figures in November",
};

/** Collected twice a day and read from data/, as PlanIt limits how often it can be asked. */
export const planningSource = {
  name: "Planning applications",
  publisher: "PlanIt",
  covers: (area: Area) => `Larger schemes put to ${area.committees.publisher}`,
  url: "https://www.planit.org.uk/",
  licence: "Free to reuse. Maps © OpenStreetMap contributors, Open Database Licence",
  refresh: "Twice a day",
};

/** Publishers whose words we may not reuse, so we only send readers to them. */
export const linkOuts = (towns: Area[]) => [
  ...towns.map((t) => ({ name: `${t.committees.publisher} news`, note: "Council announcements", url: t.councilNews })),
  { name: "Kent Police news", note: "Appeals and updates from the force", url: "https://www.kent.police.uk/news/kent/latest/" },
  { name: "Kent Fire and Rescue", note: "Latest incidents and call-outs", url: "https://www.kent.fire-uk.org/news-and-incidents" },
  { name: "Kent County Council news", note: "Highways, schools and social care", url: "https://news.kent.gov.uk/" },
];
