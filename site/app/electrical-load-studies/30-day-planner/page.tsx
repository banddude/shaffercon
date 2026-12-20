import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { ASSET_PATH, ENGINEER_URL, EV_EXAMPLE_URL, PLANNER_URL, STUDY_URL } from "@/app/config";
import { DemandProfile } from "@/app/components/DemandProfile";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { StudyActions } from "../StudyResources";
import Planner from "./Planner";
import styles from "./Planner.module.css";

const title = "30-Day Electrical Load Study Planner | Shaffer Construction";
const description = "Plan a 30-day load study. Check recording dates, count 15-minute readings per panel and prepare a quote request for electrical monitoring in Los Angeles.";
const images = [{
  url: ASSET_PATH("/images/services/la-electrical-load-study.jpg"), width: 1200, height: 630,
  alt: "Simulated electrical demand readings for a Los Angeles load study.",
}];
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: PLANNER_URL },
  openGraph: { title, description, url: PLANNER_URL, siteName: "Shaffer Construction", type: "website", images },
  twitter: { card: "summary_large_image", title, description, images },
};

const origin = "https://shaffercon.com";
const page = {
  "@context": "https://schema.org", "@type": "WebPage", "@id": origin + PLANNER_URL,
  url: origin + PLANNER_URL, name: title, description, dateModified: "2026-12-20",
  publisher: { "@id": origin + "/#organization" },
  about: { "@id": origin + STUDY_URL + "#service" },
  isPartOf: { "@id": origin + "/#website" },
};

export default function StudyPlannerPage() {
  return (
    <main className="sc-light">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} />
      <BreadcrumbSchema items={[
        { label: "Home", href: "/" }, { label: "Electrical load studies", href: STUDY_URL }, { label: "30-day planner" },
      ]} />
      <section className="sc-dark sc-section">
        <div className={`sc-shell ${styles.layout}`}>
          <div>
            <p className="sc-eyebrow">Los Angeles · Field monitoring</p>
            <h1 className="sc-display">30-day electrical load study planner</h1>
            <p className="sc-intro">Choose the number of panels and a start date to see when 30 days of monitoring would end. The planner assumes a 9 AM start in Los Angeles and accounts for daylight saving changes.</p>
            <Link prefetch={false} href={STUDY_URL} className="sc-link mt-4"><ArrowLeft size={17} /> Load study services</Link>
          </div>
          <Planner />
        </div>
      </section>
      <section className={`sc-shell sc-section ${styles.layout} ${styles.checks}`}>
        <div>
          <p className="sc-eyebrow">Before you book</p>
          <h2 className="sc-heading">Do you need 30 days of new readings?</h2>
          <p className="sc-intro">A 30-day load study records demand at a service, feeder or panel. At 15-minute intervals, one point produces 96 readings a day. Three points monitored together produce 8,640 readings in 30 days.</p>
          <p>Sometimes the engineer can use existing demand records or a load calculation. If the request cites NEC 220.87, ask which code edition applies and what the reviewer will accept for this installation.</p>
          <Link className="sc-link mt-4" href="/industry-insights/electrical-load-study-cost-los-angeles/" prefetch={false}>Compare monitoring quotes <ArrowRight size={17} /></Link>
        </div>
        <ol>
          <li><h3>1. Match the meter to the equipment</h3>
            <p>A bill showing total energy in kWh cannot tell you when an individual garage feeder peaks. Check the point ID, time interval, units and dates on the demand file before ordering another study.</p></li>
          <li><h3>2. Check the operating calendar</h3>
            <p>Flag vacancies, holidays, seasonal cooling and planned shutdowns. Thirty days at a closed facility can miss the busiest shift. Confirm what adjustments the designer needs.</p></li>
          <li><h3>3. Decide which peaks must be compared</h3>
            <p>For a new tenant on a shared service, record the main and tenant feeder together if the designer needs to see when their peaks coincide. Adding the two peaks would count the tenant twice if the main already includes that feeder.</p></li>
        </ol>
      </section>
      <section className={`sc-section ${styles.example}`}>
        <div className={`sc-shell ${styles.layout}`}>
          <div>
            <p className="sc-eyebrow">Sample report</p>
            <h2 className="sc-heading">How to read the peak</h2>
            <p className="sc-intro">In our simulated June file, the highest 15-minute average is 86 kW. It starts at 2:30 PM Pacific on June 17. That interval accounts for 21.5 kWh of energy, calculated as 86 kW × 0.25 hours.</p>
            <p>The reading describes one fictional main. See how <Link className="underline underline-offset-4" href={EV_EXAMPLE_URL} prefetch={false}>changing the EV charging schedule</Link> affects the peak on that same day.</p>
            <Link className="sc-link mt-4" prefetch={false} href={ENGINEER_URL + "#example"}>Download the sample PDF and CSV <ArrowRight size={17} /></Link>
          </div>
          <DemandProfile />
        </div>
      </section>
      <section className="sc-shell sc-section">
        <h2 className="sc-heading">Need monitoring in Los Angeles?</h2>
        <p className="sc-intro">Tell Shaffer Construction what you plan to add, which equipment needs monitoring and when your engineer needs the results.</p>
        <StudyActions />
      </section>
    </main>
  );
}
