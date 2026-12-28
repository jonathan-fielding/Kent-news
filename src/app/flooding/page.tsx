import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { FloodingView } from "@/views/flooding";

export const metadata: Metadata = { title: "Floods" };

export default function Page() {
  return <Shell><FloodingView /></Shell>;
}
