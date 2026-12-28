import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { BusinessesView } from "@/views/businesses";

export const metadata: Metadata = { title: "Businesses" };

export default function Page() {
  return <Shell><BusinessesView /></Shell>;
}
