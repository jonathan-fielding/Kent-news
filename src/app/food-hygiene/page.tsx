import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { FoodHygieneView } from "@/views/food-hygiene";

export const metadata: Metadata = { title: "Food" };

export default function Page() {
  return <Shell><FoodHygieneView /></Shell>;
}
