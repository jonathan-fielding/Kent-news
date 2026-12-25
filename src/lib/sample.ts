import { area, sources } from "./config";
import { parseTitle } from "./collectors/committees";
import { previousMonth } from "./collectors/police";
import type { ClosureItem, CrimeItem, FloodItem, HygieneItem, MeetingItem, RiverItem } from "./types";

/**
 * Invented items for development, dated relative to today. Business names are
 * made up on purpose: never pair a real business with a made-up rating.
 */
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

export const sampleMeetings = (): MeetingItem[] =>
  ([
    [0, "Agenda for Planning Committee"],
    [1, "Minutes of Cabinet"],
    [1, "Agenda for Overview and Scrutiny Committee"],
    [2, "Decision: Town centre parking review"],
    [3, "Minutes of Audit Committee"],
    [4, "Agenda for Licensing Sub-Committee"],
    [5, "Agenda for Joint Transportation Board"],
    [6, "Minutes of Full Council"],
  ] as const).map(([ago, title], i) => ({
    id: `sample-meeting-${i}`,
    source: "ashford-committees",
    area: area.slug,
    type: "meeting",
    date: daysAgo(ago),
    title,
    link: sources["ashford-committees"].url,
    licence: sources["ashford-committees"].licence,
    details: { ...parseTitle(title), committee: title.replace(/^(Agenda for|Minutes of|Decision:) /, "") },
  }));

export const sampleClosures = (): ClosureItem[] => [{
  id: "sample-closure-0",
  source: "road-closures",
  area: area.slug,
  type: "closure",
  date: daysAgo(-2),
  title: "M99 eastbound junction 1 entry slip road closure",
  link: sources["road-closures"].url,
  licence: sources["road-closures"].licence,
  details: { where: "", times: [2, 3].map((n) => ({ from: daysAgo(-n), to: daysAgo(-n - 0.4) })), closed: true, lines: [[[-600, -300], [-300, -150]]] },
}];

export const sampleFloods = (): FloodItem[] =>
  ([
    [0.1, 3, "Flood alert", "Upper River Stour", "River Stour", true],
    [0.4, 3, "Flood alert", "Rivers Eden and Medway", "River Medway", false],
    [1.2, 4, "Warning no longer in force", "River Beult", "River Beult", true],
  ] as const).map(([ago, level, severity, title, water, local], i) => ({
    id: `sample-flood-${i}`,
    source: "ea-floods",
    area: area.slug,
    type: "flood",
    date: daysAgo(ago),
    title,
    link: "https://check-for-flooding.service.gov.uk/",
    licence: sources["ea-floods"].licence,
    details: { level, severity, water, local },
  }));

export const sampleRivers = (): RiverItem[] =>
  ([
    ["Great Stour", "Example gauge", 0.9, 0.1, 0.8, "Above usual"],
    ["East Stour", "Sample gauge", 0.3, 0.1, 0.9, "Usual"],
  ] as const).map(([river, place, level, typicalLow, typicalHigh, state], i) => ({
    id: `sample-river-${i}`,
    source: "ea-rivers",
    area: area.slug,
    type: "river",
    date: daysAgo(0),
    title: `${river} at ${place}`,
    link: sources["ea-rivers"].url,
    licence: sources["ea-rivers"].licence,
    details: { river, place, level, typicalLow, typicalHigh, state },
  }));

export const sampleHygiene = (): HygieneItem[] =>
  ([
    [1, "Example Bakery", "Retailers - other", "TN23", "5"],
    [2, "Sample Street Café", "Restaurant/Cafe/Canteen", "TN24", "5"],
    [2, "Placeholder Pizza", "Takeaway/sandwich shop", "TN23", "3"],
    [3, "The Demo Arms", "Pub/bar/nightclub", "TN26", "4"],
    [5, "Specimen Spice", "Restaurant/Cafe/Canteen", "TN23", "5"],
    [6, "Testing Tearoom", "Restaurant/Cafe/Canteen", "TN30", "5"],
    [8, "Mock Chop House", "Restaurant/Cafe/Canteen", "TN24", "1"],
    [9, "Prototype Primary Kitchen", "School/college/university", "TN25", "5"],
    [12, "Dummy Deli", "Retailers - other", "TN30", "4"],
    [14, "Fictional Fish Bar", "Takeaway/sandwich shop", "TN24", "2"],
  ] as const).map(([ago, business, kind, locality, rating], i) => ({
    id: `sample-hygiene-${i}`,
    source: "food-hygiene",
    area: area.slug,
    type: "hygiene",
    date: daysAgo(ago),
    title: `${business} rated ${rating} out of 5`,
    link: sources["food-hygiene"].url,
    licence: sources["food-hygiene"].licence,
    details: { business, kind, locality, rating },
  }));

export const sampleCrime = (): CrimeItem[] => {
  const month = previousMonth(previousMonth(daysAgo(0).slice(0, 7)));
  const categories = [
    { name: "Violence and sexual offences", count: 140 },
    { name: "Shoplifting", count: 60 },
    { name: "Anti-social behaviour", count: 50 },
    { name: "Criminal damage and arson", count: 30 },
    { name: "Public order", count: 20 },
    { name: "Other theft", count: 15 },
    { name: "Vehicle crime", count: 10 },
    { name: "Burglary", count: 5 },
  ];
  const total = categories.reduce((sum, c) => sum + c.count, 0);
  return [{
    id: "sample-crime",
    source: "police-data",
    area: area.slug,
    type: "crime",
    date: `${month}-01`,
    title: `${total} crimes and anti-social incidents near ${area.name} town centre`,
    link: sources["police-data"].url,
    licence: sources["police-data"].licence,
    details: { month, total, previousTotal: 350, categories },
  }];
};
