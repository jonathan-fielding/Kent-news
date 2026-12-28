import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { CouncilView } from "@/views/council";

export const metadata: Metadata = { title: "Council" };

export default function Page() {
  return <Shell><CouncilView /></Shell>;
}
