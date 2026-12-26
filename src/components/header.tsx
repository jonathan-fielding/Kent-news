import Link from "next/link";
import { areas, site, type Area } from "@/lib/config";
import { NavLinks, Places } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function Header({ area, section }: { area?: Area; section?: string }) {
  return (
    <header className="gutter bg-field text-white">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
        <Link href="/" className="mr-auto text-3xl font-extrabold tracking-tight">{site.name}</Link>
        <Places towns={areas.map(({ slug, name }) => ({ slug, name }))} county={site.county} current={area?.slug} />
        <ThemeToggle />
      </div>
      <NavLinks town={area?.slug} section={section} />
    </header>
  );
}
