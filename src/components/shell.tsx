import type { ReactNode } from "react";
import type { Area } from "@/lib/config";
import { Footer } from "./footer";
import { Header } from "./header";

/** The frame around every page. Pages about no town in particular leave out `area`. */
export function Shell({ area, children }: { area?: Area; children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:p-4">Skip to content</a>
      <Header area={area} />
      <main id="main" className="flex-1">{children}</main>
      <Footer area={area} />
    </>
  );
}
