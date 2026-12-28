import type { Metadata } from "next";
import { areaFrom } from "@/lib/town";
import { CouncilView } from "@/views/council";

export const metadata: Metadata = { title: "Council" };

export default async function Page({ params }: PageProps<"/[town]/council">) {
  return <CouncilView area={await areaFrom(params)} />;
}
