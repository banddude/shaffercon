import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Phone, Plus, ShieldCheck } from "lucide-react";
import { ASSET_PATH, CSLB_LOOKUP, telHref } from "@/app/config";
import { getSiteConfig } from "@/lib/db";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceSchema } from "@/app/components/schemas/ServiceSchema";
import { YouTubeVideoSection, type YouTubeVideoItem } from "@/app/components/YouTubeEmbed";
import JobProof from "@/app/_work/JobProof";
import s from "./HazardousPanelPage.module.css";

export interface HazardousPanelServiceConfig {
  slug: string;
  breadcrumbLabel: string;
  eyebrow: string;
  h1: string;
  serviceName: string;
  description: string;
  answerCapsule: string;
  intro: string;
  visualHeading: string;
  visualIntro: string;
  safetyWarning: string;
  visualCues: Array<{ title: string; text: string }>;
  insuranceHeading: string;
  insuranceIntro: string;
  insuranceChecklist: Array<{ label: string; detail: string }>;
  utilityHeading: string;
  utilityIntro: string;
  utilityRows: Array<[string, string, string]>;
  timelineSteps: Array<[string, string]>;
  faqs: Array<{ question: string; answer: string }>;
  siblingLink: { href: string; label: string };
  videos?: YouTubeVideoItem[];
}

export default function HazardousPanelPage({ config }: { config: HazardousPanelServiceConfig }) {
  const { phone } = getSiteConfig().contact;
  const canonicalUrl = `https://shaffercon.com/electrical-services/${config.slug}/`;
  const quoteHref = "/contact-us/?service=panel_upgrades";

  return (
    <main className="sc-light">
      <ServiceSchema
        serviceName={config.serviceName}
        description={config.description}
        areaServed="Los Angeles"
        url={canonicalUrl}
      />
      <FAQPageSchema faqs={config.faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Panel upgrades", href: "/electrical-services/panel-upgrades/" },
          { label: config.breadcrumbLabel },
        ]}
      />

      <section className={`sc-dark ${s.hero}`}>
        <img
          src={ASSET_PATH("/images/field/panel-960.webp")}
          alt="New UL-listed 200 amp residential electrical panel and meter main installed in Los Angeles"
          fetchPriority="high"
        />
        <div className={`sc-shell ${s.heroInner}`}>
          <p className="sc-eyebrow">{config.eyebrow}</p>
          <h1 className="sc-display">{config.h1}</h1>
          <aside className={s.capsule} aria-label="Quick answer">
            <p className={s.capsuleLabel}>Los Angeles C-10 Quick Reference</p>
            <p>{config.answerCapsule}</p>
          </aside>
          <p className="sc-intro">{config.intro}</p>
          <div className="sc-actions">
            <Link href={quoteHref} prefetch={false} className="sc-button">
              Request panel replacement quote <ArrowRight size={18} />
            </Link>
            <a href={telHref(phone)} className="sc-button sc-button--outline">
              <Phone size={18} /> Call {phone}
            </a>
          </div>
        </div>
      </section>

      <nav aria-label="Panel replacement resources" className={s.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/hazardous-panel-checker/">Hazardous panel checker <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#visual-id">Safe visual ID</Link>
          <Link prefetch={false} href="#insurance-checklist">Insurance proof checklist</Link>
          <Link prefetch={false} href="#utility-timeline">LADBS, LADWP &amp; SCE timeline</Link>
          <Link prefetch={false} href="#prices">Finished LA prices</Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section id="visual-id" className="sc-shell sc-section">
        <p className="sc-eyebrow">Safe visual identification</p>
        <h2 className="sc-heading">{config.visualHeading}</h2>
        <p className="sc-intro">{config.visualIntro}</p>
        <aside className={s.safetyNote} aria-label="Electrical safety notice">
          <p><strong>Safety rule:</strong> {config.safetyWarning}</p>
        </aside>
        <div className={s.grid3}>
          {config.visualCues.map((cue) => (
            <article key={cue.title}>
              <h3>{cue.title}</h3>
              <p>{cue.text}</p>
            </article>
          ))}
        </div>
        <div className="sc-actions">
          <Link href="/tools/hazardous-panel-checker/" prefetch={false} className="sc-button">
            Run the free Hazardous Panel Checker <ArrowRight size={17} />
          </Link>
          <Link
            href="/industry-insights/california-zinsco-federal-pacific-panel-insurance-non-renewal-guide/"
            prefetch={false}
            className="sc-link"
          >
            Read the California insurance non-renewal guide <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {config.videos && config.videos.length > 0 && (
        <YouTubeVideoSection
          eyebrow="Video walkthrough · @shaffercon"
          heading="Watch our Los Angeles panel & load-study breakdown"
          videos={config.videos}
        />
      )}

      <section id="insurance-checklist" className={s.band}>
        <div className={`sc-shell sc-section ${s.split}`}>
          <div>
            <p className="sc-eyebrow">California homeowners insurance</p>
            <h2 className="sc-heading">{config.insuranceHeading}</h2>
            <p className="sc-intro">{config.insuranceIntro}</p>
            <div className="sc-actions">
              <a href={telHref(phone)} className="sc-button">
                <Phone size={18} /> Call {phone} for an underwriting quote
              </a>
              <Link href="/realtors/" prefetch={false} className="sc-link">
                Escrow &amp; realtor turnaround <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
          <ul className={s.checklist}>
            {config.insuranceChecklist.map((item) => (
              <li key={item.label}>
                <CheckCircle2 size={20} aria-hidden="true" />
                <div>
                  <strong>{item.label}:</strong> {item.detail}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="utility-timeline" className="sc-shell sc-section">
        <div className={s.split}>
          <div>
            <p className="sc-eyebrow">Permits &amp; utility spot approval</p>
            <h2 className="sc-heading">{config.utilityHeading}</h2>
            <p className="sc-intro">{config.utilityIntro}</p>
            <div className={s.tableWrap} role="region" aria-label="LADBS, LADWP and SCE replacement scenarios" tabIndex={0}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col">Scope Scenario</th>
                    <th scope="col">Utility / Permit Path</th>
                    <th scope="col">Typical Timeline</th>
                  </tr>
                </thead>
                <tbody>
                  {config.utilityRows.map(([scenario, pathInfo, timeline]) => (
                    <tr key={scenario}>
                      <td>{scenario}</td>
                      <td>{pathInfo}</td>
                      <td>{timeline}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <p className="sc-eyebrow">How replacement works</p>
            <h2 className="sc-heading">Permitted step-by-step schedule</h2>
            <ol className={s.timeline}>
              {config.timelineSteps.map(([title, body], idx) => (
                <li key={title}>
                  <span aria-hidden="true">0{idx + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <JobProof id="panel" />

      <section id="questions" className={`sc-shell sc-section ${s.questions}`}>
        <div>
          <p className="sc-eyebrow">Before you book</p>
          <h2 className="sc-heading">Replacement questions</h2>
        </div>
        <div>
          {config.faqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question} <Plus size={21} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={s.band}>
        <div className={`sc-shell sc-section ${s.split}`}>
          <div>
            <p className="sc-eyebrow">Shaffer Construction, Inc.</p>
            <h2 className="sc-heading">Get a clear C-10 replacement quote</h2>
            <p className="sc-intro">
              Send a photo of the closed panel door, interior breaker label and your city/utility (plus any insurance non-renewal deadline). Our Los Angeles office at 325 N. Larchmont Blvd. #202 handles the full replacement, grounding, surge protection and final permit sign-off.
            </p>
            <p className="mt-4 font-bold flex items-center gap-2">
              <ShieldCheck size={20} aria-hidden="true" style={{ color: "var(--primary)" }} />
              <a href={CSLB_LOOKUP} className="underline underline-offset-4">CSLB #994593</a> · Class A, B &amp; C-10 · DIR #1000065014
            </p>
            <div className="sc-actions">
              <a href={telHref(phone)} className="sc-button">
                <Phone size={18} /> Call {phone}
              </a>
              <Link href={quoteHref} prefetch={false} className="sc-button sc-button--outline">
                Request an estimate <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <nav className={s.linksList} aria-label="Related panel replacement resources">
            <Link prefetch={false} href="/tools/hazardous-panel-checker/">
              Free Hazardous Panel &amp; Insurance Checker <ArrowUpRight size={18} />
            </Link>
            <Link prefetch={false} href={config.siblingLink.href}>
              {config.siblingLink.label} <ArrowUpRight size={18} />
            </Link>
            <Link prefetch={false} href="/electrical-services/panel-upgrades/">
              Los Angeles electrical panel upgrades overview <ArrowUpRight size={18} />
            </Link>
            <Link
              prefetch={false}
              href="/industry-insights/california-zinsco-federal-pacific-panel-insurance-non-renewal-guide/"
            >
              California Zinsco &amp; FPE insurance non-renewal guide <ArrowUpRight size={18} />
            </Link>
            <Link prefetch={false} href="/realtors/">
              Escrow &amp; real estate panel repair estimates <ArrowUpRight size={18} />
            </Link>
            <Link prefetch={false} href="/tools/los-angeles-electrical-cost-report/">
              Compare two Los Angeles panel upgrade quotes <ArrowUpRight size={18} />
            </Link>
          </nav>
        </div>
      </section>
    </main>
  );
}
