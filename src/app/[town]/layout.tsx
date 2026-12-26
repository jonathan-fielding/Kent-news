import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { areas, site } from "@/lib/config";
import { areaFrom } from "@/lib/town";

/** Every page is finished before it is sent, so an unknown town or business is a real 404. */
export const ensureStatic = "navigation";
export const instant = false;

export const generateStaticParams = () => areas.map((a) => ({ town: a.slug }));

export async function generateMetadata({ params }: LayoutProps<"/[town]">): Promise<Metadata> {
  const { name } = await areaFrom(params);
  return {
    title: { absolute: `${site.name}: ${name}`, template: `%s in ${name} | ${site.name}` },
    description: `Council papers, flood warnings, food hygiene and crime figures for ${name}, from open data.`,
  };
}

export default async function TownLayout({ params, children }: LayoutProps<"/[town]">) {
  return <Shell area={await areaFrom(params)}>{children}</Shell>;
}
