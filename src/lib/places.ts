import { areas, site, type Area } from "./config";

/**
 * What a page covers: one town, or with no town the whole county, which is every town we have. Both are drawn by the
 * same view, so they always have the same layout.
 */
export function placeOf(area?: Area) {
  return { towns: area ? [area] : areas, name: area?.name ?? site.county, base: area ? `/${area.slug}` : "" };
}
