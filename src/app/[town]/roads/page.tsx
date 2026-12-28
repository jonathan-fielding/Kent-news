import type { Metadata } from "next";
import { areaFrom } from "@/lib/town";
import { RoadsView } from "@/views/roads";

export const metadata: Metadata = { title: "Travel" };

export default async function Page({ params }: PageProps<"/[town]/roads">) {
  return <RoadsView area={await areaFrom(params)} />;
}
