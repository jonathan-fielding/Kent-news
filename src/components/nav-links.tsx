"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "@/lib/sections";

const pill = "border border-white/60 px-3 py-1 text-sm font-semibold hover:underline aria-[current=true]:bg-white aria-[current=true]:text-[#8f0d26]";
const link = "px-3 py-2.5 text-base font-semibold underline-offset-8 hover:underline aria-[current]:underline aria-[current]:decoration-2";

/** The part of an address after the town, or after / on pages about the whole county. */
const sectionOf = (path: string, town?: string) => path.split("/")[town ? 2 : 1] ?? "";

/** The county and each town. Choosing one stays in the same section. */
export function Places({ towns, county, current }: { towns: { slug: string; name: string }[]; county: string; current?: string }) {
  const at = sectionOf(usePathname(), current);
  // A business belongs to one town, so its page leads to that town's directory, and to Food for the county.
  const here = at === "businesses" ? "food-hygiene" : at;
  const shared = here === "news" || sections.some((s) => s.path === here);
  const places = [{ slug: "", name: `All ${county}` }, ...towns];
  return (
    <ul aria-label="Choose a place" className="flex flex-wrap gap-2">
      {places.map((p) => {
        const section = p.slug && at === "businesses" ? at : shared ? here : "";
        return (
          <li key={p.slug}>
            <Link
              href={[p.slug, section].filter(Boolean).map((part) => `/${part}`).join("") || "/"}
              aria-current={p.slug === (current ?? "") ? "true" : undefined} className={`block ${pill}`}
            >
              {p.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** `section` is the path of the section an article belongs to, as its address doesn't say. */
export function NavLinks({ town, section }: { town?: string; section?: string }) {
  const path = usePathname();
  const home = town ? `/${town}` : "/";
  const at = sectionOf(path, town);
  const current = section ?? (at === "businesses" ? "food-hygiene" : at);
  return (
    <nav aria-label="Sections" className="-mx-3 flex flex-wrap border-t border-white/25">
      <Link href={home} aria-current={path === home ? "page" : undefined} className={link}>News</Link>
      {sections.map((s) => {
        const href = `${town ? `/${town}` : ""}/${s.path}`;
        return (
          <Link key={s.path} href={href} aria-current={path === href ? "page" : current === s.path ? "true" : undefined} className={link}>
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
