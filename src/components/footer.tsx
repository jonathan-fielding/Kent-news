import Link from "next/link";
import { Fragment } from "react";
import { areas, site, type Area } from "@/lib/config";

export function Footer({ area }: { area?: Area }) {
  return (
    <footer className="gutter bg-field py-10 text-base text-white">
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
          . Uses Environment Agency flood and river level data from the real-time data API (Beta).{" "}
          {(area ? [area] : areas).map((a) => (
            <Fragment key={a.slug}>
              <Link className="underline" href={`/${a.slug}/sources`}>{area ? "All sources" : `Sources for ${a.name}`}</Link>.{" "}
            </Fragment>
          ))}
          <Link className="underline" href="/privacy">Privacy</Link>
        </p>
      </div>
    </footer>
  );
}
