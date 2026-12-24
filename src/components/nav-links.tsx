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
    <nav aria-label="Sections" className="-mx-3">
      <ul className="flex flex-wrap">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="block px-3 py-2.5 font-medium underline-offset-8 hover:underline focus-visible:outline-white aria-[current=page]:underline aria-[current=page]:decoration-2"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
