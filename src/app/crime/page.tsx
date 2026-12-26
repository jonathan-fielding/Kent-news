import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { CrimeView } from "@/views/crime";

export const metadata: Metadata = { title: "Crime" };

export default function Page() {
  return <Shell><CrimeView /></Shell>;
}
