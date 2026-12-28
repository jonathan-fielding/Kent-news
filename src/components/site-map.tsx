"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Nearby } from "@/lib/planning";

/** How far out to shade when we only have the site's postcode. */
const ROUGH_METRES = 250;

/**
 * A street map that can be zoomed and moved. The tiles come from OpenStreetMap as the reader looks at them.
 * The page's text gives the same facts for those who can't use it.
 */
export function SiteMap({ lat, lng, exact, places = [], label }: {
  lat: number; lng: number; exact: boolean; places?: Nearby["places"]; label: string;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let gone = false;
    let remove = () => {};
    // Leaflet needs a browser, so it is only loaded in one.
    import("leaflet").then(({ default: L }) => {
      if (gone || !box.current) return;
      const map = L.map(box.current, { scrollWheelZoom: false }).setView([lat, lng], exact ? 17 : 15);
      remove = () => map.remove();
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      L.control.scale({ imperial: false }).addTo(map);
      const red = "#b5122e";
      if (!exact) {
        L.circle([lat, lng], { radius: ROUGH_METRES, color: red, weight: 2, dashArray: "6 6", fillOpacity: 0.15, interactive: false }).addTo(map);
        return;
      }
      L.circleMarker([lat, lng], { radius: 11, color: "#fff", weight: 4, fillColor: red, fillOpacity: 1, interactive: false }).addTo(map);
      const east = 111_320 * Math.cos((lat * Math.PI) / 180);
      places.forEach((p, i) => {
        // Names come from OpenStreetMap, so they are set as text, never as HTML.
        const name = document.createElement("span");
        name.textContent = `${p.name} (${p.kind.toLowerCase()})`;
        L.marker([lat - p.y / 111_320, lng + p.x / east], {
          icon: L.divIcon({ className: "", iconSize: [22, 22], html: `<span class="grid size-[22px] place-items-center rounded-full border-2 border-white bg-[#0d6d8c] text-xs font-bold text-white">${i + 1}</span>` }),
          keyboard: false,
        }).bindTooltip(name).addTo(map);
      });
    });
    return () => { gone = true; remove(); };
  }, [lat, lng, exact, places]);

  // "isolate" keeps the map's own layers below the site's menus.
  return <div ref={box} role="region" aria-label={label} className="isolate aspect-square w-full border border-line bg-wash sm:aspect-[4/3]" />;
}
