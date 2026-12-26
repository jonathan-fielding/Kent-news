import Link from "next/link";
import { areas, site, type Area } from "@/lib/config";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";
import { TownPicker } from "./town-picker";

export function Header({ area, section }: { area?: Area; section?: string }) {
  return (
    <header className="gutter bg-field text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-4 pt-3 xl:gap-x-8 md:pb-1">
        <div className="flex flex-wrap items-center gap-x-2 text-2xl tracking-tight xl:mr-auto">
          <Link href="/" className="py-1 font-extrabold">{site.name}</Link>
          <TownPicker towns={areas.map(({ slug, name }) => ({ slug, name }))} county={site.county} current={area?.slug} />
        </div>
        <ThemeToggle className="xl:order-last" />
        <NavLinks town={area?.slug} section={section} />
      </div>
    </header>
  );
}
