# Kent Pulse

Prototype of an automated local news site, covering Ashford and Canterbury. Built with Next.js and Tailwind CSS.

```bash
npm install
npm run dev
```

## How it works

Each source has a collector in `src/lib/collectors`. Every collector returns the same item shape
(`src/lib/types.ts`), and `src/lib/items.ts` caches each one on its own schedule.

| Page | Source |
| --- | --- |
| Council | Ashford: committee RSS. Canterbury: the list behind the council's public meetings calendar |
| Planning | Medium and Large applications from [PlanIt](https://www.planit.org.uk/api/), with what is nearby from OpenStreetMap |
| Flooding | Environment Agency warnings and river levels |
| Food hygiene | Food Standards Agency ratings |
| Businesses | A directory of every rated food business, with a page for each, from the same ratings |
| Crime | data.police.uk street-level crime |
| Roads | National Highways planned closures, Department for Transport collision statistics |
| Sources | Health, refresh schedule and licence for each source |

The site is arranged by section and place. Every page for a town, such as `/canterbury/crime`, has one for the whole
county, such as `/crime`, drawn by the same view in `src/views` with every town's data together. Figures are added up,
leaving out any month or year that a town lacks. The place's name in the header switches between places. The front
pages, `/` and `/<town>`, are built from the articles, newest first. Flood notices in force show above it, from the live source. Addresses below a section from before there was a
second town, such as `/businesses/<name>`, go to Ashford.

Canterbury's council uses Qualigraf, which has no feed or documented API. We read the same public list its calendar
page does, so it could change without notice. It gives the date of each meeting but not when papers were published, so
those pages list meetings instead.

## Articles

`npm run collect` also writes a news article for anything new in `data/`, saved in `data/articles/<YYYY-MM>.json` and
shown under `/news`. `npm run articles` does the same without fetching. The wording is fixed sentences in
`src/lib/articles.ts`, with no AI-written text.

| New data | Article |
| --- | --- |
| Council paper, or a meeting that has been held | One each. A Modern.gov "issue" published with its decision is left out |
| Month of crime figures | One per town |
| Year of collision figures | One per town, final figures only |
| Flood notices | One per day and severity, leaving out places reported in the past three days |
| Planning application | One when it arrives, and one when it is decided or withdrawn |
| Hygiene ratings | A round-up per town for each finished week. Low scorers are never named |

An article is dated by when its source published the news, not when we fetched it. For crime that is the date on the
police's monthly download, and for collisions the date GOV.UK says the final figures were added. Without a date, the
article waits.

An article is never rewritten. If the police or the Department for Transport revise a figure, it gains a correction.
The first run goes back 90 days for council papers and flood notices, and only as far as the newest month and year
for crime and collisions.

## Adding a town

1. Add an entry to `areas` in `src/lib/config.ts`.
2. Add the town to `MAPS` in `scripts/make-map.py`, make its map, and import the map in `src/lib/map.ts`.
3. Run `npm run collect` to save its first data. For older council papers, see below.

## Saved data

`.github/workflows/collect.yml` runs `npm run collect` twice a day and commits anything new to `data/<town>`.
Each commit to `main` redeploys the site. A source that fails saves nothing, and does not stop the others.

- `planning/applications.json`: each larger planning application, updated as it is decided. A run looks back 180 days.
- `planning/nearby/<reference>.json`: streets, schools, surgeries and parks around a site, from OpenStreetMap data
  (Open Database Licence). A run looks up 6 per town; `NEARBY=100 npm run collect` does them all.
- `council/<YYYY-MM>.json`: council papers, or meetings for Canterbury once they have been held. Every run looks back 30 days, so a missed run catches up. Saved
  papers are never removed.
- `hygiene/ratings.json`: the current rating of every rated business, one per line. Businesses that leave the
  register leave this file.
- `hygiene/changes.json`: each new inspection of a business we already had, with its previous rating.
- `crime/months.json`: monthly totals by type. The police publish 36 months; older ones stay here. The newest
  three are checked again each run, because totals can be revised.
- `collisions/years.json`: yearly totals of injury collisions by severity and road. The source files are about
  20 MB each and have no version, so a run compares their size with `bytes` and only downloads those that changed.
- `rivers/<YYYY-MM>.json`: each gauge's lowest, average and highest level per day (UTC). The API keeps about a month.
- `floods/<YYYY-MM>.json`: flood notices seen by a run. A notice that comes and goes between runs is missed.
  Never use this to say what is in force: that always comes from the live source.

To fetch older council papers, run `npm run collect -- 2025-01-01`.

This repository is public and git keeps everything, so never save personal data here. For
food businesses and planning applications, that means the postcode district only. Business pages show no more than that
either, and link to the agency for the address. Planning is the exception for place: larger schemes are saved with
their site address, without the postcode, and a map point.

## Planning

`src/lib/collectors/planning.ts` decides what is written about: full or outline applications that PlanIt rates Medium
or Large, leaving out works to a single home and requests about earlier permissions. Single homes that the council
does not mark as householder applications are picked out by their wording, so check the list now and then.

PlanIt asks for no more than one search a minute, and for a way to contact you: set the repository variable
`PLANIT_CONTACT` to an address you are happy to send it.

How good a site's position is depends on the council. Canterbury gives its own grid reference, so its maps have a
marker. PlanIt has at best the postcode for Ashford, so its maps shade an area and say they are approximate, and some
have no map at all. Ashford's [own planning map](https://www.ashford.gov.uk/planning-and-development/planning-datarecords/planning-interactive-maps/)
has site outlines, but we have found no licence to reuse them.

The street maps are [OpenStreetMap tiles](https://operations.osmfoundation.org/policies/tiles/), loaded by the
reader's browser. That service is for light use, so a busier site would need another tile provider.

## Road closures

The Roads page needs a free key from the [National Highways developer portal](https://developer.data.nationalhighways.co.uk/)
in `NATIONAL_HIGHWAYS_KEY`. Without it, that section says it is unavailable. The key allows 10 calls a minute and one
check takes about 4, so only the Roads page makes it, once for every town. Closures are never saved. The API's "unplanned" closures are left
out: they come from overhead signs, give no cause, and none seen in December 2026 were near Ashford.

The maps behind them, `src/lib/maps/<town>.json`, are cut down from Ordnance Survey open data by `scripts/make-map.py`.
They only need making again for a new town or a new major road, and the site never contacts Ordnance Survey.

## When a source fails

In development, `SAMPLE_DATA=fallback` (set in `.env.development`) shows invented items, labelled as
sample data. In production, food hygiene falls back to the ratings saved in `data/` and says so. Any
other failed source says it is unavailable. Leave the variable unset there, so the site can never show
an invented flood warning.

## Not built yet

- Accidents, and roadworks on local roads. Local works need Street Manager, which pushes about a million
  messages a month for England. We found no free feed of live accidents.
- Rail and buses.
- Alerts when a source goes quiet (the Sources page only displays it).
- The weekly email digest and more towns.
