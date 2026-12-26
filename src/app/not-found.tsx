import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { ArticleHead } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Shell>
      <ArticleHead section="Error 404" title="We can’t find that page" byline="Pick a town at the top of the page, or see news from all of Kent." />
    </Shell>
  );
}
