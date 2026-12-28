import type { Metadata } from "next";
import { areaFrom } from "@/lib/town";
import { BusinessesView } from "@/views/businesses";

export async function generateMetadata({ params }: PageProps<"/[town]/businesses">): Promise<Metadata> {
  const area = await areaFrom(params);
  return {
    title: "Businesses",
    description: `Food businesses in the ${area.council} of ${area.name}, from restaurants and pubs to shops and caterers, with their food hygiene ratings.`,
  };
}

export default async function Page({ params }: PageProps<"/[town]/businesses">) {
  return <BusinessesView area={await areaFrom(params)} />;
}
