"use client";

import { useState } from "react";
import { Map } from "lucide-react";
import dynamic from "next/dynamic";

const ServiceAreasMap = dynamic(() => import("@/app/components/ServiceAreasMap"), {
  ssr: false, loading: () => <p role="status">Loading the service area map…</p>,
});

interface ServiceAreasMapWrapperProps {
  locations: Array<{ location_name: string; location_slug: string }>;
}

export default function ServiceAreasMapWrapper({ locations }: ServiceAreasMapWrapperProps) {
  // Keep the full list of locations in static HTML. Load Leaflet and the
  // local basemap only if the visitor chooses the map.
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4">
      <button type="button" className="sc-link" aria-controls="area-map"
        aria-expanded={open} onClick={() => setOpen(current => !current)}>
        <Map size={18} /> {open ? "Hide map" : "Show interactive map"}
      </button>
      <div className="isolate mt-3 h-[min(65vh,600px)]" id="area-map" hidden={!open}>
        {open && <ServiceAreasMap locations={locations} />}
      </div>
    </div>
  );
}
