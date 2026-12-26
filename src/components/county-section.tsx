import type { ReactNode } from "react";
import type { Article } from "@/lib/articles";
import { site } from "@/lib/config";
import { sectionLabel } from "@/lib/sections";
import { SectionStories } from "./section-stories";
import { Shell } from "./shell";

/** A section for the whole county: stories, then each town's data. `urgent` goes above the stories. */
export function CountySection({ section, urgent, children }: { section: Article["section"]; urgent?: ReactNode; children: ReactNode }) {
  return (
    <Shell>
      <h1 className="gutter pt-10 font-serif text-5xl font-bold">{sectionLabel(section)}</h1>
      {urgent}
      <SectionStories section={section} />
      <div className="gutter py-12">
        <h2 className="mb-6 font-serif text-3xl font-bold">The data for {site.county}</h2>
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-2">{children}</div>
      </div>
    </Shell>
  );
}
