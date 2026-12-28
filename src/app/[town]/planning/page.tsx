import type { Metadata } from "next";
import { areaFrom } from "@/lib/town";
import { PlanningView } from "@/views/planning";

export const metadata: Metadata = { title: "Planning" };

export default async function Page({ params }: PageProps<"/[town]/planning">) {
  return <PlanningView area={await areaFrom(params)} />;
}
