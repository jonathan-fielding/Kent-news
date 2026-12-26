import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { RoadsView } from "@/views/roads";

export const metadata: Metadata = { title: "Travel" };

export default function Page() {
  return <Shell><RoadsView /></Shell>;
}
