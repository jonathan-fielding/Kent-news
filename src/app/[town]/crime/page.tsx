import type { Metadata } from "next";
import { areaFrom } from "@/lib/town";
import { CrimeView } from "@/views/crime";

export const metadata: Metadata = { title: "Crime" };

export default async function Page({ params }: PageProps<"/[town]/crime">) {
  return <CrimeView area={await areaFrom(params)} />;
}
