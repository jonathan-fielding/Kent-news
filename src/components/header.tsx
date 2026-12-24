import Link from "next/link";
import { area, site } from "@/lib/config";
import { NavLinks } from "./nav-links";

export function Header() {
  return (
    <header className="gutter bg-field text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-8 pt-3 md:pb-1">
        <Link href="/" className="py-1 text-2xl font-extrabold tracking-tight">
          {site.name} <span className="font-normal opacity-85">{area.name}</span>
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
