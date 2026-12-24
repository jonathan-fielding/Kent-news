"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Home"],
  ["/council", "Council"],
  ["/crime", "Crime"],
  ["/flooding", "Flooding"],
  ["/food-hygiene", "Food hygiene"],
  ["/sources", "Sources"],
] as const;

export function NavLinks() {
  const path = usePathname();
  return (
    <nav aria-label="Sections" className="gutter bg-kent text-white">
      <ul className="-mx-3 flex flex-wrap md:justify-center">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="block px-3 py-2.5 font-semibold hover:bg-black/20 focus-visible:outline-offset-[-3px] focus-visible:outline-white aria-[current=page]:bg-black/30"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
