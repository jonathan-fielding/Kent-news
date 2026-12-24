# Kent News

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
| Crime | data.police.uk street-level crime |
| Sources | Health, refresh schedule and licence for each source |

Town-specific settings are in `src/lib/config.ts`.

## When a source fails

In development, `SAMPLE_DATA=fallback` (set in `.env.development`) shows invented items, labelled as
sample data. In production, a failed source says it is unavailable. Leave the variable unset there, so
the site can never show an invented flood warning.

## Not built yet

- A database. Items live only in the cache, so there is no history, and the council feed covers about a week.
- Roadworks, rail, buses and planning.
- Alerts when a source goes quiet (the Sources page only displays it).
- The weekly email digest and other towns.
