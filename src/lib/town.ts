import { notFound } from "next/navigation";
import { findArea, type Area } from "./config";

/** The town a page's address names. */
export async function areaFrom(params: Promise<{ town: string }>): Promise<Area> {
  return findArea((await params).town) ?? notFound();
}
