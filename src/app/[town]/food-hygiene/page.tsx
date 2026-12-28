import type { Metadata } from "next";
import { areaFrom } from "@/lib/town";
import { FoodHygieneView } from "@/views/food-hygiene";

export const metadata: Metadata = { title: "Food" };

export default async function Page({ params }: PageProps<"/[town]/food-hygiene">) {
  return <FoodHygieneView area={await areaFrom(params)} />;
}
