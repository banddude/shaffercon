import { ClipboardCheck, PlugZap } from "lucide-react";
import { serviceLocalSignals, type LocalSeoFacts } from "@/lib/local-seo";

interface LocalProofSectionProps {
  locationName: string;
  locationSlug: string;
  facts: LocalSeoFacts;
  serviceType?: string;
  serviceName?: string;
  serviceDisplayName?: string;
}

export default function LocalProofSection({
  locationName, locationSlug, facts, serviceType, serviceName, serviceDisplayName,
}: LocalProofSectionProps) {
  const signals = serviceLocalSignals(serviceType, serviceName, serviceDisplayName, locationName);

  return (
    <section className="py-12 md:py-16" style={{ background: "var(--sc-pale)" }} data-local-seo-section={locationSlug}>
      <div className="sc-shell">
        <p className="sc-eyebrow">Before work starts</p>
        <h2 className="sc-heading">Planning electrical work in {locationName}</h2>
        <div className="mt-8 grid lg:grid-cols-2 gap-6 lg:gap-16">
          <div>
            <h3 className="text-xl font-extrabold flex items-center gap-3">
              <PlugZap style={{ color: "var(--sc-blue)" }} /> Utility &amp; permits
            </h3>
            <p className="mt-4">{facts.permitNote}</p>
            <dl className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3">
              <dt className="font-bold">Utility</dt><dd>{facts.utilityName}</dd>
              <dt className="font-bold">Permit office</dt><dd>{facts.permitOffice}</dd>
            </dl>
            <p className="mt-4 text-sm" style={{ color: "var(--sc-muted)" }}>We’ll confirm the utility and permitting agency for your address.</p>
          </div>
          <div>
            <h3 className="text-xl font-extrabold flex items-center gap-3">
              <ClipboardCheck style={{ color: "var(--sc-blue)" }} /> What we check on site
            </h3>
            <ul className="mt-4 list-disc pl-5 space-y-3">
              {signals.map(signal => <li key={signal}>{signal}</li>)}
            </ul>
          </div>
        </div>
        <details className="mt-8 border-t" style={{ borderColor: "var(--sc-border)" }}>
          <summary className="py-4 cursor-pointer font-bold" style={{ color: "var(--sc-blue)" }}>Property and access considerations in {locationName}</summary>
          <div className="grid md:grid-cols-3 gap-5" style={{ color: "var(--sc-muted)" }}>
            <p>{facts.propertyContext}</p><p>{facts.parkingContext}</p><p>{facts.commercialContext}</p>
          </div>
        </details>
      </div>
    </section>
  );
}
