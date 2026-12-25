"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/council", "Council"],
  ["/flooding", "Flooding"],
  ["/food-hygiene", "Food hygiene"],
  ["/businesses", "Businesses"],
  ["/crime", "Crime"],
  ["/roads", "Roads"],
  ["/sources", "Sources"],
] as const;

export function NavLinks() {
  const path = usePathname();
  return (
    <nav aria-label="Sections" className="-mx-3 flex flex-wrap max-lg:basis-full">
      {links.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          className="px-3 py-2.5 text-base font-medium underline-offset-8 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
