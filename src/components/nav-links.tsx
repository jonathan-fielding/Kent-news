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
] as const;

export function NavLinks({ town }: { town: string }) {
  const path = usePathname();
  return (
    <nav aria-label="Sections" className="-mx-3 flex flex-wrap max-lg:basis-full">
      {links.map(([section, label]) => {
        const href = `/${town}${section}`;
        return (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          className="px-3 py-2.5 text-base font-medium underline-offset-8 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2"
        >
          {label}
        </Link>
        );
      })}
    </nav>
  );
}
