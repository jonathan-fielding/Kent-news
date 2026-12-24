import Link from "next/link";
import { area, site } from "@/lib/config";
import { longDate } from "@/lib/format";
import { getNow } from "@/lib/items";
import { NavLinks } from "./nav-links";

export async function Header() {
  const now = await getNow();
  return (
    <header className="gutter bg-field text-white">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 pt-5 pb-3">
        <Link href="/" className="font-serif text-4xl leading-none font-black tracking-tight focus-visible:outline-white md:text-5xl">
          {site.name} <span className="font-normal">{area.name}</span>
        </Link>
        <p className="mt-2 text-sm">{longDate(now)}</p>
      </div>
      <div className="border-t border-white/30"><NavLinks /></div>
    </header>
  );
}
