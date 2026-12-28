import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { PlanningView } from "@/views/planning";

export const metadata: Metadata = { title: "Planning" };

export default function Page() {
  return <Shell><PlanningView /></Shell>;
}
