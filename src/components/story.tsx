import Link from "next/link";
import { site, type Area, type linkOuts } from "@/lib/config";
import { longDate, shortDate } from "@/lib/format";
import type { Story, Update } from "@/lib/stories";
import { Scene } from "./scene";
import { SectionArt } from "./section-art";
import { SampleTag } from "./ui";

/** The towns something is about, each leading to that town's own page. None means it is about the whole county. */
function TownTags({ towns, className = "" }: { towns: Area[]; className?: string }) {
  const tag = "inline-block border border-current px-2 text-sm leading-6 font-semibold";
  return (
    <ul aria-label="Where this is about" className={`flex flex-wrap gap-2 ${className}`}>
      {towns.length ? towns.map((t) => (
        <li key={t.slug}><Link href={`/${t.slug}`} className={`${tag} hover:underline`}>{t.name}</Link></li>
      )) : <li className={tag}>{site.county}</li>}
    </ul>
  );
}

/** The top of a front page. `tags` says which towns stories are about, for pages that cover more than one. */
export function Lead({ story, now, area, tags }: { story?: Story; now: string; area?: Area; tags?: boolean }) {
  return (
    <div className="bg-kent text-white">
      <div className="gutter pt-8 pb-6 md:pt-10">
        <p className="mb-5 text-lg">{longDate(now)}</p>
        {story ? (
          <article>
            {tags && <TownTags towns={story.towns} className="mb-3" />}
            <p className="mb-2">
              {story.sample && <SampleTag />}
              <span className="font-semibold">{story.section}</span> | {story.dateline}
            </p>
            <h1 className="max-w-4xl font-serif text-4xl leading-[1.05] font-bold text-balance md:text-[3.25rem]">
              <Link href={story.href} className="hover:underline">{story.headline}</Link>
            </h1>
            <p className="mt-3 max-w-3xl font-serif text-xl leading-normal">{story.standfirst}</p>
          </article>
        ) : (
          <>
            <h1 className="font-serif text-4xl leading-tight font-bold">We can&apos;t reach our sources right now</h1>
            <p className="mt-3 text-lg">We try again every few minutes. Meanwhile, the publishers&apos; own sites are linked below.</p>
          </>
        )}
      </div>
      <Scene area={area} className="block h-48 w-full md:h-72" />
    </div>
  );
}

export function StoryCard({ story, tags }: { story: Story; tags?: boolean }) {
  return (
    <article className="grid grid-cols-[2fr_3fr] content-start gap-4 sm:block">
      <SectionArt section={story.section} className="block aspect-video w-full sm:mb-3" />
      <div>
        {tags && <TownTags towns={story.towns} className="mb-2 text-kent-ink" />}
        <h2 className="font-serif text-xl leading-tight font-bold">
          <Link href={story.href} className="hover:underline">{story.headline}</Link>
        </h2>
        <p className="mt-2 hidden text-soft sm:block">{story.standfirst}</p>
        <p className="mt-2 text-sm text-soft">
          {story.sample && <SampleTag />}
          <span className="font-semibold text-kent-ink">{story.section}</span> | {story.dateline}
        </p>
      </div>
    </article>
  );
}

export function Latest({ updates, sample, tags }: { updates: Update[]; sample: boolean; tags?: boolean }) {
  return (
    <aside className="bg-wash p-5">
      <h2 className="mb-2 font-serif text-2xl font-bold">Latest</h2>
      {sample && <SampleTag />}
      {updates.length ? (
        <ol className="divide-y divide-line">
          {updates.map((u) => (
            <li key={u.id} className="py-2.5 last:pb-0">
              <p className="text-sm text-soft"><time dateTime={u.date}>{shortDate(u.date)}</time> | {u.section}</p>
              <Link href={u.link} className="block leading-snug font-semibold hover:underline">{u.text}</Link>
              {tags && <TownTags towns={u.towns} className="mt-1.5 text-kent-ink" />}
            </li>
          ))}
        </ol>
      ) : <p>No recent updates.</p>}
    </aside>
  );
}

export function OtherPublishers({ links }: { links: ReturnType<typeof linkOuts> }) {
  return (
    <div className="bg-wash">
      <div className="gutter py-10">
        <h2 className="mb-4 font-serif text-2xl font-bold">From other publishers</h2>
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {links.map((l) => (
            <li key={l.url}>
              <a href={l.url} className="font-serif text-lg leading-snug font-bold hover:underline">{l.name}</a>
              <p className="text-soft">{l.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
