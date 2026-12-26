import Link from "next/link";
import { areas, site, type Area } from "@/lib/config";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";
import { TownPicker } from "./town-picker";

export function Header({ area }: { area?: Area }) {
  return (
    <header className="gutter bg-field text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-4 pt-3 lg:gap-x-8 md:pb-1">
        <div className="flex flex-wrap items-center gap-x-2 text-2xl tracking-tight lg:mr-auto">
          <Link href={area ? `/${area.slug}` : "/"} className="py-1 font-extrabold">{site.name}</Link>
          <TownPicker towns={areas.map(({ slug, name }) => ({ slug, name }))} current={area?.slug} />
        </div>
        <ThemeToggle className="lg:order-last" />
        {area ? <NavLinks town={area.slug} /> : <div className="pb-3 max-lg:basis-full" />}
      </div>
    </header>
  );
}
