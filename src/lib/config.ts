import type { SourceId } from "./types";

export const site = { name: "Kent News" };

/** Shown on the Privacy page. Fill in both before publishing it: the law requires a real name and contact. */
export const publisher = { name: "[YOUR NAME]", email: "[CONTACT EMAIL]" };

/** Everything specific to one town. Add another object to cover another town. */
export const area = {
  slug: "ashford",
  name: "Ashford",
  county: "Kent",
  lat: 51.1465,
  lng: 0.875,
  hygieneAuthority: "Ashford",
  /** Office for National Statistics code for the borough. */
  district: "E07000105",
  /** How far from the town centre to list closures on major roads. */
  roadsKm: 20,
  committeeFeed: "https://ashford.moderngov.co.uk/mgRss.aspx?XXR=0",
  /** Words that mark a county flood notice as local. */
  floodTerms: ["ashford", "stour", "beult", "tenterden", "wye", "aldington"],
};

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

export const sources: Record<SourceId, SourceConfig> = {
  "ashford-committees": {
    id: "ashford-committees",
    name: "Committee papers",
    publisher: "Ashford Borough Council",
    covers: "Agendas, minutes and decisions",
    url: "https://ashford.moderngov.co.uk/",
    licence: "Title and link only",
    refresh: "Every hour",
    quietAfterDays: 14,
  },
  "ea-floods": {
    id: "ea-floods",
    name: "Flood warnings",
    publisher: "Environment Agency",
    covers: "Alerts and warnings across Kent",
    url: "https://environment.data.gov.uk/flood-monitoring/doc/reference",
    licence: OGL,
    refresh: "Every 15 minutes",
    quietAfterDays: null,
  },
  "ea-rivers": {
    id: "ea-rivers",
    name: "River levels",
    publisher: "Environment Agency",
    covers: "Gauges within 10 km of Ashford",
    url: "https://check-for-flooding.service.gov.uk/river-and-sea-levels",
    licence: OGL,
    refresh: "Every 15 minutes",
    quietAfterDays: 1,
  },
  "food-hygiene": {
    id: "food-hygiene",
    name: "Food hygiene ratings",
    publisher: "Food Standards Agency",
    covers: "Every rated business in the borough",
    url: "https://ratings.food.gov.uk/",
    licence: OGL,
    refresh: "Every day",
    quietAfterDays: 30,
  },
  "police-data": {
    id: "police-data",
    name: "Street-level crime",
    publisher: "data.police.uk",
    covers: "Monthly totals within a mile of the town centre",
    url: "https://data.police.uk/",
    licence: OGL,
    refresh: "Every day (published monthly)",
    quietAfterDays: 120,
  },
  "road-closures": {
    id: "road-closures",
    name: "Planned road closures",
    publisher: "National Highways",
    covers: "Closures on motorways and major A roads within 20 km of Ashford, two weeks ahead",
    url: "https://developer.data.nationalhighways.co.uk/",
    licence: "National Highways licence, based on the Open Government Licence",
    refresh: "Every hour",
    quietAfterDays: null,
  },
};

/** Published once or twice a year, so read from data/ and never checked live. */
export const collisionSource = {
  name: "Road collisions",
  publisher: "Department for Transport",
  covers: "Collisions in the borough that injured someone",
  url: "https://www.gov.uk/government/statistical-data-sets/road-safety-open-data",
  licence: OGL,
  refresh: "Every year, with early figures in November",
};

/** Publishers whose words we may not reuse, so we only send readers to them. */
export const linkOuts = [
  { name: "Ashford Borough Council news", note: "Council announcements", url: "https://www.ashford.gov.uk/news" },
  { name: "Kent Police news", note: "Appeals and updates from the force", url: "https://www.kent.police.uk/news/kent/latest/" },
  { name: "Kent Fire and Rescue", note: "Latest incidents and call-outs", url: "https://www.kent.fire-uk.org/news-and-incidents" },
  { name: "Kent County Council news", note: "Highways, schools and social care", url: "https://news.kent.gov.uk/" },
];
