import type { Area } from "../config";
import { get } from "../http";
import type { Application } from "../planning";

const API = "https://www.planit.org.uk/api/applics/json";
/** How far back to look for new applications and for news of older ones. */
const DAYS = 180;
/** PlanIt asks for no more than one search a minute. */
const GAP_MS = 61_000;

type Row = {
  uid: string;
  description: string | null;
  app_size: string;
  app_state: string | null;
  start_date: string | null;
  decided_date: string | null;
  consulted_date: string | null;
  address: string | null;
  postcode: string | null;
  /** Only there when the council gives its own grid reference. */
  easting?: number | string | null;
  url: string | null;
  link: string;
  location: { coordinates: [lng: number, lat: number] } | null;
  kind: string | null;
  homes: number | string | null;
};
export type PlanningResponse = { records: Row[]; total: number | null; error?: string };

/** Only what we save. The full records hold addresses of applicants and agents. */
const FIELDS = "uid,description,app_size,app_state,start_date,decided_date,consulted_date,address,postcode,url,link,location,kind:other_fields->application_type,homes:other_fields->n_dwellings,easting:other_fields->easting";

/** The district is saved on its own, and the full postcode not at all. */
export const withoutPostcode = (address: string) =>
  address.replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, "").replace(/\s+/g, " ").replace(/\s+,/g, ",").replace(/,(\s*,)+/g, ",").replace(/[\s,]+$/, "").trim();

/** Questions about whether permission is needed, not requests for it. */
const NOT_A_REQUEST = /screening|scoping|lawful|non[- ]material|variation|discharge/i;
const ONE_HOME = [
  /\b(a|an|one|1|1no\.?|single|new|replacement|detached|self[- ]build)\s+([\w-]+\s+){0,4}?(dwelling(house)?|house|bungalow|annexe?)\b/i,
  /\b(two|one|single|three)[- ](and[- ]a[- ]half[- ])?storey (dwelling|house)\b/i,
  /\b(extension|loft conversion|dormer|porch|conservatory|annexe)\b/i,
  /\bseparate dwelling\b|\binto a single residential\b|\bto (a )?residential dwelling\b|\bto provide a dwelling\b/i,
  /\bmobile home\b/i,
  // Things people build for themselves at home.
  /\b(home (office|gym|based)|rear garden|domestic|detached (double )?garage|shepherd.s hut|m[eé]nage|riding arena|dropped kerbs?|tennis court)/i,
  /\bsingle self[- ]contained\b|\b(1|one|no\.? ?1) residential flat\b/i,
];

/**
 * Works to one home are left out however PlanIt rates their size: a map to someone's house is not news.
 * The council marks householder applications. Other single homes are picked out by their wording.
 */
export function isOneHome(kind: string, description: string, homes: number | null) {
  if (/householder/i.test(kind)) return true;
  if (homes !== null && homes > 1) return false;
  // Schemes for several homes can mention an annexe or an extension too.
  if (/\b([2-9]|\d{2,})\s*(no\.?|x)?\s+([\w-]+\s+){0,3}?(dwellings|houses|flats|apartments|homes|units)\b/i.test(description)) return false;
  return ONE_HOME.some((pattern) => pattern.test(description));
}

export function parsePlanning({ records }: PlanningResponse): Application[] {
  return records.flatMap((r) => {
    const kind = r.kind ?? "";
    const description = r.description?.replace(/\s+/g, " ").trim() ?? "";
    const homes = Number(r.homes) > 0 ? Number(r.homes) : null;
    if (!r.start_date || !description || (r.app_size !== "Medium" && r.app_size !== "Large")) return [];
    if (NOT_A_REQUEST.test(kind) || isOneHome(kind, description, homes)) return [];
    return [{
      id: r.uid,
      description,
      kind,
      size: r.app_size,
      state: r.app_state ?? "Other",
      received: r.start_date,
      decided: r.decided_date,
      commentsBy: r.consulted_date,
      homes,
      address: withoutPostcode(r.address ?? ""),
      district: r.postcode?.trim().split(/\s+/)[0] ?? "",
      location: r.location ? { lat: r.location.coordinates[1], lng: r.location.coordinates[0], exact: Boolean(r.easting) } : null,
      link: r.url ?? r.link,
    }];
  });
}

let next = 0;
async function takeTurn() {
  const wait = next - Date.now();
  next = Math.max(Date.now(), next) + GAP_MS;
  if (wait > 0) await new Promise((done) => setTimeout(done, wait));
}

export async function collectPlanning(area: Area, now = new Date()) {
  await takeTurn();
  const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const query = new URLSearchParams({
    auth: area.name,
    start_date: day(now.getTime() - DAYS * 86_400_000),
    end_date: day(now.getTime()),
    app_size: "Medium,Large",
    app_type: "Full,Outline",
    pg_sz: "1000",
    compress: "on",
    select: FIELDS,
  });
  // PlanIt asks for a way to get in touch. Set PLANIT_CONTACT to an address you are happy to send it.
  const contact = process.env.PLANIT_CONTACT;
  const res = await get(`${API}?${query}`, { "User-Agent": `KentPulse-prototype/0.1${contact ? ` (${contact})` : ""}` }, 60_000);
  const data = (await res.json()) as PlanningResponse;
  if (data.error) throw new Error(`PlanIt: ${data.error}`);
  // No matches comes back with a null total. A short page means we would be missing some.
  if (!Array.isArray(data.records) || (data.total ?? 0) > data.records.length) throw new Error("PlanIt gave an incomplete answer");
  return parsePlanning(data);
}
