# Kent Pulse

Prototype of an automated local news site, starting with Ashford. Built with Next.js and Tailwind CSS.

```bash
npm install
npm run dev
```

## How it works

Each source has a collector in `src/lib/collectors`. Every collector returns the same item shape
(`src/lib/types.ts`), and `src/lib/items.ts` caches each one on its own schedule.

| Page | Source |
| --- | --- |
| Council | Ashford committee RSS |
| Flooding | Environment Agency warnings and river levels |
| Food hygiene | Food Standards Agency ratings |
| Businesses | A directory of every rated food business, with a page for each, from the same ratings |
| Crime | data.police.uk street-level crime |
| Roads | National Highways planned closures, Department for Transport collision statistics |
| Sources | Health, refresh schedule and licence for each source |

## Saved data

`.github/workflows/collect.yml` runs `npm run collect` twice a day and commits anything new to `data/ashford`.
Each commit to `main` redeploys the site. A source that fails saves nothing, and does not stop the others.

- `council/<YYYY-MM>.json`: council papers. Every run looks back 30 days, so a missed run catches up. Saved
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

Town-specific settings are in `src/lib/config.ts`.

## Road closures

The Roads page needs a free key from the [National Highways developer portal](https://developer.data.nationalhighways.co.uk/)
in `NATIONAL_HIGHWAYS_KEY`. Without it, that section says it is unavailable. The key allows 10 calls a minute and one
check takes about 4, so only the Roads page makes it. Closures are never saved. The API's "unplanned" closures are left
out: they come from overhead signs, give no cause, and none seen in December 2026 were near Ashford.

The map behind them, `src/lib/maps/ashford.json`, is cut down from Ordnance Survey open data by `scripts/make-map.py`.
It only needs making again for a new town or a new major road, and the site never contacts Ordnance Survey.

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
- The weekly email digest and other towns.
