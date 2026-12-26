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
3. Optionally, draw a scene for its front page in `src/components/scene.tsx`.
4. Run `npm run collect` to save its first data. For older council papers, see below.

## Saved data

`.github/workflows/collect.yml` runs `npm run collect` twice a day and commits anything new to `data/<town>`.
Each commit to `main` redeploys the site. A source that fails saves nothing, and does not stop the others.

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
food businesses, that means the postcode district only. Business pages show no more than that either, and link to the
agency for the address.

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
- Rail, buses and planning.
- Alerts when a source goes quiet (the Sources page only displays it).
- The weekly email digest and more towns.
