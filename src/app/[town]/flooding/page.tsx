import type { Metadata } from "next";
import { areaFrom } from "@/lib/town";
import { FloodingView } from "@/views/flooding";

export const metadata: Metadata = { title: "Floods" };

export default async function Page({ params }: PageProps<"/[town]/flooding">) {
  return <FloodingView area={await areaFrom(params)} />;
}
