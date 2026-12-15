"use client";

import React from "react";
import Link from "next/link";
import { MapContainer, SVGOverlay, ZoomControl, Marker, Popup, Tooltip, useMapEvents } from "react-leaflet";
import { DivIcon, type LatLngBoundsExpression, type Map as LeafletMap } from "leaflet";
import basemap from "./la-basemap.json";
import "leaflet/dist/leaflet.css";

interface Location {
  location_name: string;
  location_slug: string;
  latitude: number;
  longitude: number;
}

// Coordinates for all service areas (approximate city centers)
const LOCATION_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "altadena": { lat: 34.1898, lng: -118.1312 },
  "atwater-village": { lat: 34.1189, lng: -118.2618 },
  "beverly-hills": { lat: 34.0736, lng: -118.4004 },
  "boyle-heights": { lat: 34.0333, lng: -118.2067 },
  "burbank": { lat: 34.1808, lng: -118.3090 },
  "culver-city": { lat: 34.0211, lng: -118.3965 },
  "echo-park": { lat: 34.0780, lng: -118.2607 },
  "glendale": { lat: 34.1425, lng: -118.2551 },
  "highland-park": { lat: 34.1142, lng: -118.1951 },
  "hollywood": { lat: 34.0928, lng: -118.3287 },
  "inglewood": { lat: 33.9617, lng: -118.3531 },
  "long-beach": { lat: 33.7701, lng: -118.1937 },
  "los-feliz": { lat: 34.1070, lng: -118.2927 },
  "pacific-palisades": { lat: 34.0454, lng: -118.5260 },
  "pasadena": { lat: 34.1478, lng: -118.1445 },
  "santa-clarita": { lat: 34.3917, lng: -118.5426 },
  "santa-monica": { lat: 34.0195, lng: -118.4912 },
  "sherman-oaks": { lat: 34.1508, lng: -118.4496 },
  "silver-lake": { lat: 34.0870, lng: -118.2704 },
  "torrance": { lat: 33.8358, lng: -118.3406 },
  "venice": { lat: 33.9850, lng: -118.4695 },
  "west-hollywood": { lat: 34.0900, lng: -118.3617 },
};

interface ServiceAreasMapProps {
  locations: Array<{ location_name: string; location_slug: string }>;
}

// Geographic context from public-domain U.S. Census Bureau cartographic
// boundaries and TIGER/Line roads. See scripts/generate_la_basemap.py.
// The paths live in this on-demand chunk, with no third-party tile requests.
const bounds = basemap.bounds as LatLngBoundsExpression;
const attributes = { viewBox: basemap.viewBox, preserveAspectRatio: "none", "aria-hidden": "true" };
const customIcon = new DivIcon({
  className: "area-marker",
  html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
    <path stroke="var(--background)" fill="var(--sc-blue)" d="M12 22s8-7.6 8-13a8 8 0 1 0-16 0c0 5.4 8 13 8 13Z"/>
    <circle fill="var(--background)" cx="12" cy="9" r="3"/>
  </svg>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -26],
});

const offsets = { bottom: [0, 0], top: [0, -28], left: [-13, -15], right: [13, -15] } as const;
type Direction = keyof typeof offsets;
type Box = { x: number; y: number; halfWidth: number; halfHeight: number };

// Try each side of the pin. Avoid covering other markers or clipping labels
// as the visitor zooms. Crowded pins still show their name on hover or focus.
function visibleLabels(map: LeafletMap, locations: Location[]) {
  const size = map.getSize();
  const pins = locations.map(loc => ({
    loc, point: map.latLngToContainerPoint([loc.latitude, loc.longitude]),
  }));
  const blocked: Box[] = pins.map(({ point }) => ({
    x: point.x, y: point.y - 14, halfWidth: 11, halfHeight: 13,
  }));
  const labels = new Map<string, Direction>();
  for (const { loc, point: { x, y } } of pins) {
    if (x < 0 || x > size.x || y < 20 || y > size.y) continue;
    const halfWidth = loc.location_name.length * 4 + 8;
    const candidates: [Direction, number, number][] = [
      ["bottom", x, y + 11],
      ["top", x, y - 39],
      ["left", x - halfWidth - 13, y - 15],
      ["right", x + halfWidth + 13, y - 15],
    ];
    for (const [direction, cx, cy] of candidates) {
      if (cx < halfWidth || cx + halfWidth > size.x || cy < 12 || cy > size.y - 38) continue;
      if (blocked.some(box => Math.abs(box.x - cx) < box.halfWidth + halfWidth
        && Math.abs(box.y - cy) < box.halfHeight + 11)) continue;
      labels.set(loc.location_slug, direction);
      blocked.push({ x: cx, y: cy, halfWidth, halfHeight: 12 });
      break;
    }
  }
  return labels;
}

function LocationPins({ locations }: { locations: Location[] }) {
  const [labels, setLabels] = React.useState<Map<string, Direction>>(new Map());
  const map = useMapEvents({
    moveend: () => setLabels(visibleLabels(map, locations)),
    resize: () => setLabels(visibleLabels(map, locations)),
  });
  React.useEffect(() => {
    setLabels(visibleLabels(map, locations));
  }, [map, locations]);

  return locations.map(loc => {
    const direction = labels.get(loc.location_slug);
    return (
      <Marker key={loc.location_slug} position={[loc.latitude, loc.longitude]}
        title={loc.location_name} icon={customIcon} riseOnHover>
        <Tooltip key={direction || "hover"} permanent={!!direction} direction={direction || "top"}
          offset={[...offsets[direction || "top"]]} className="location-label">
          {loc.location_name}
        </Tooltip>
        <Popup>
          <div className="p-2">
            <strong className="block text-lg mb-2">{loc.location_name}</strong>
            <Link prefetch={false} href={`/service-areas/${loc.location_slug}/`} className="text-base font-bold">
              View services →
            </Link>
          </div>
        </Popup>
      </Marker>
    );
  });
}

export default function ServiceAreasMap({ locations }: ServiceAreasMapProps) {
  // Locations without coordinates still appear in the list below the map.
  const mapped = locations.filter(loc => LOCATION_COORDINATES[loc.location_slug]).map(loc => ({
    ...loc,
    latitude: LOCATION_COORDINATES[loc.location_slug].lat,
    longitude: LOCATION_COORDINATES[loc.location_slug].lng,
  }));

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden"
      role="region" aria-label="Interactive map of service areas"
      style={{ border: "1px solid var(--sc-border)" }}>
      <MapContainer
        bounds={mapped.map(loc => [loc.latitude, loc.longitude])}
        boundsOptions={{ paddingTopLeft: [40, 50], paddingBottomRight: [40, 48] }}
        minZoom={9} maxZoom={13} zoomSnap={0.25}
        maxBounds={bounds} maxBoundsViscosity={1}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false} attributionControl={false} zoomControl={false}
      >
        <ZoomControl position="bottomleft" />
        <SVGOverlay bounds={bounds} attributes={attributes}>
          <path d={basemap.land} fill="var(--sc-pale)" />
          <path d={basemap.urban} fill="var(--section-gray)" />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={basemap.streets} stroke="var(--sc-border)" vectorEffect="non-scaling-stroke" />
            <path d={basemap.highways} stroke="var(--sc-accent)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
          </g>
        </SVGOverlay>
        <LocationPins locations={mapped} />
      </MapContainer>
      <span className="absolute bottom-0 right-0 px-2 py-1 text-xs z-[500] bg-[var(--background)]">
        Map data · U.S. Census Bureau
      </span>

      <style jsx global>{`
        .leaflet-popup-content-wrapper {
          background: var(--background);
          border: 1px solid var(--section-border);
          border-radius: 8px;
          box-shadow: 0 4px 6px -1px color-mix(in srgb, var(--text) 10%, transparent);
        }
        .leaflet-popup-tip {
          background: var(--background);
          border: 1px solid var(--section-border);
        }
        #area-map .leaflet-container {
          font-family: inherit;
          color: var(--sc-ink);
          background: color-mix(in srgb, var(--primary) 24%, var(--background));
        }
        #area-map .leaflet-container a { color: var(--sc-blue); }
        #area-map .leaflet-popup-content { margin: 14px; }
        #area-map .leaflet-popup-close-button { color: var(--sc-ink); font-size: 21px; }
        #area-map .area-marker:focus-visible,
        #area-map .leaflet-container a:focus-visible {
          outline: 3px solid var(--sc-ink);
          outline-offset: 2px;
        }
        #area-map .area-marker:hover path, #area-map .area-marker:focus path { fill: var(--sc-ink); }
        #area-map .location-label.leaflet-tooltip {
          background: var(--background);
          color: var(--sc-ink);
          border: none;
          border-radius: 4px;
          font: 750 12px/1.35 Manrope, sans-serif;
          padding: 1px 5px;
          margin: 0;
          box-shadow: 0 1px 5px var(--sc-border);
        }
        #area-map .location-label::before { display: none; }
      `}</style>
    </div>
  );
}
