"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { sections } from "@/lib/sections";

const link = "px-3 py-2.5 text-base font-medium underline-offset-8 hover:underline aria-[current]:underline aria-[current]:decoration-2";

/** `section` is the path of the section an article belongs to, as its address doesn't say. */
export function NavLinks({ town, section }: { town?: string; section?: string }) {
  const path = usePathname();
  const home = town ? `/${town}` : "/";
  const at = path.split("/")[town ? 2 : 1] ?? "";
  const current = section ?? (at === "businesses" ? "food-hygiene" : at);
  return (
    <nav aria-label="Sections" className="-mx-3 flex flex-wrap max-xl:basis-full">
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
