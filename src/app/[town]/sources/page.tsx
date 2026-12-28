import type { Metadata } from "next";
import { areaFrom } from "@/lib/town";
import { SourcesView } from "@/views/sources";

export const metadata: Metadata = { title: "Sources" };

export default async function Page({ params }: PageProps<"/[town]/sources">) {
  return <SourcesView area={await areaFrom(params)} />;
}
