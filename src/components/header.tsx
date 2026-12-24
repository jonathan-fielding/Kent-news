import Link from "next/link";
import { area, site } from "@/lib/config";
import { longDate } from "@/lib/format";
import { getNow } from "@/lib/items";
import { NavLinks } from "./nav-links";

export async function Header() {
  const now = await getNow();
  return (
    <header>
      <div className="gutter grid items-end gap-x-6 py-4 text-sm text-soft md:grid-cols-[1fr_auto_1fr] md:py-6">
        <p className="order-2 text-center md:order-none md:text-left">{longDate(now)}</p>
        <Link href="/" className="text-center font-serif text-5xl leading-none font-black tracking-tight text-ink md:text-6xl">
          {site.name}
        </Link>
        <p className="hidden text-right md:block">{area.name} edition</p>
      </div>
      <NavLinks />
    </header>
  );
}
