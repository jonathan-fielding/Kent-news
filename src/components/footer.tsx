import Link from "next/link";
import { areas, site, type Area } from "@/lib/config";
import { sections } from "@/lib/sections";

function Column({ title, links }: { title: string; links: { href: string; name: string }[] }) {
  return (
    <div>
      <h2 className="mb-2 font-bold">{title}</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {links.map((l) => <li key={l.href}><Link href={l.href} className="hover:underline">{l.name}</Link></li>)}
      </ul>
    </div>
  );
}

export function Footer({ area }: { area?: Area }) {
  const base = area ? `/${area.slug}` : "";
  return (
    <footer className="gutter bg-field py-10 text-base text-white">
      <div className="mb-8 grid gap-6 md:grid-cols-3">
        <Column title="Sections" links={[{ href: base || "/", name: "News" }, ...sections.map((s) => ({ href: `${base}/${s.path}`, name: s.label }))]} />
        <Column title="Places" links={[{ href: "/", name: `All ${site.county}` }, ...areas.map((a) => ({ href: `/${a.slug}`, name: a.name }))]} />
        <Column title="About" links={[
          ...(area ? [area] : areas).map((a) => ({ href: `/${a.slug}/sources`, name: area ? "All sources" : `Sources for ${a.name}` })),
          { href: "/privacy", name: "Privacy" },
        ]} />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <p className="max-w-prose">
          {site.name} is a prototype. Pages are assembled automatically from public data, with no
          AI-written text. Check the original source before relying on anything here.
        </p>
        <p className="max-w-prose md:justify-self-end">
          Contains public sector information licensed under the{" "}
          <a className="underline" href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">
            Open Government Licence v3.0
          </a>
          . Uses Environment Agency flood and river level data from the real-time data API (Beta).
        </p>
      </div>
    </footer>
  );
}
