import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { SourcesView } from "@/views/sources";

export const metadata: Metadata = { title: "Sources" };

export default function Page() {
  return <Shell><SourcesView /></Shell>;
}
