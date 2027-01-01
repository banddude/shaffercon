import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, CalendarDays, ChartNoAxesCombined, FileDown, Network, Table2, Warehouse } from "lucide-react";
import { getSiteConfig } from "@/lib/db";
import { DemandProfile } from "@/app/components/DemandProfile";
import { ASSET_PATH, ENGINEER_URL, PARTNER_SPEC_SHEET_PDF, PLANNER_URL, SAMPLE_30_DAY_REPORT_PDF, STUDY_URL, STUDY_QUOTE, SAMPLE_CSV, SAMPLE_REPORT, withBasePath } from "@/app/config";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { StudyFiles, StudyActions } from "../StudyResources";
import ScopeRequest from "./ScopeRequest";
import styles from "./Engineers.module.css";

const title = "Electrical Load Monitoring for Engineers in Los Angeles";
const description = "Specify field monitoring in Los Angeles. Download a load study scope sheet, sample 30-day PDF report and matching 15-minute CSV data for design review.";

const images = [{
  url: ASSET_PATH("/images/services/load-monitoring-engineers.jpg"), width: 1200, height: 630,
  alt: "Electrical load monitoring for engineers. Simulated 15-minute demand and sample report.",
}];

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: ENGINEER_URL },
  openGraph: {
    title, description, url: ENGINEER_URL, siteName: "Shaffer Construction",
    type: "website", locale: "en_US", images,
  },
  twitter: { card: "summary_large_image", title, description, images },
};

const exampleUrl = "https://shaffercon.com" + ENGINEER_URL + "#example";
const dataset = {
  "@context": "https://schema.org", "@type": "Dataset",
  "@id": exampleUrl, url: exampleUrl,
  name: "Simulated 30-day electrical load study at 15-minute intervals",
  description: "A fictional main with 2,880 consecutive 15-minute average demand readings in kW, local timestamps, UTC offsets and a point ID. For spreadsheet testing only.",
  creator: { "@id": "https://shaffercon.com/#organization" },
  isAccessibleForFree: true, temporalCoverage: "2026-06-01/2026-06-30",
  variableMeasured: { "@type": "PropertyValue", name: "15-minute average electrical demand", unitText: "kW" },
  distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: "https://shaffercon.com" + SAMPLE_CSV },
  subjectOf: { "@type": "DigitalDocument", name: "Simulated load study report", url: "https://shaffercon.com" + SAMPLE_REPORT },
};

const items = [
  [Network, "Monitoring points", "Mark each main, feeder or panel on the one-line diagram. Include the equipment ID, voltage, phase and rating if known. Say which points need simultaneous readings."],
  [CalendarDays, "Duration & interval", "State the logging window, demand interval and deadline. For a 30-day study at 15-minute intervals, allow additional time for access, installation, removal and reporting."],
  [Warehouse, "Site conditions", "List operating hours, production shifts, known shutdowns and seasonal loads. Include a building contact, escort requirements and any limits on outages or after-hours work."],
  [ChartNoAxesCombined, "Data & reporting", "Identify the readings and units you need. Specify peak demand, timestamps, time zone and file format by monitoring point. Attach the reviewer’s comment if one prompted the study."],
] as const;

export default function EngineersPage() {
  const { contact } = getSiteConfig();

  return (
    <main className="sc-light">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dataset) }} />
      <BreadcrumbSchema items={[
        { label: "Home", href: "/" },
        { label: "Electrical load studies", href: STUDY_URL },
        { label: "For engineers" },
      ]} />
      <section className={`sc-dark ${styles.hero}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">Los Angeles · C-10 #994593</p>
            <h1 className="sc-display">Electrical load monitoring for engineers</h1>
            <p className="sc-intro">Specify a main switchboard, feeder or group of panels. We coordinate site access, install and remove the loggers, and deliver timestamped readings for your design review.</p>
            <StudyActions />
          </div>
          <div className={styles.files}>
            <h2>Save Shaffer for your next project</h2>
            <p>Forward the one-page scope sheet to a project manager or save our office number for your next site.</p>
            <StudyFiles />
            <Link className="sc-link mt-3" prefetch={false} href="#example">View sample report and CSV <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <section id="example" className={`sc-section ${styles.example}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">Simulated example</p>
            <h2 className="sc-heading">A 30-day load study report</h2>
            <p className="sc-intro">Check your spreadsheet against our June 2026 CSV. It includes 2,880 consecutive 15-minute averages for one sample main, with the interval start, UTC offset and equipment ID. The peak is 86 kW at 2:30 PM Pacific on June 17.</p>
            <p className={styles.note}>This fictional dataset illustrates the file format. It cannot establish site capacity or be used for permitting.</p>
            <div className="sc-actions">
              <a className="sc-button" href={withBasePath(SAMPLE_30_DAY_REPORT_PDF)} download><FileDown size={18} /> 3-page NEC 220.87 sample report (PDF)</a>
              <a className="sc-link" href={withBasePath(PARTNER_SPEC_SHEET_PDF)} download><FileDown size={18} /> C-10 partner spec sheet (PDF)</a>
              <a className="sc-link" href={withBasePath(SAMPLE_REPORT)} download><FileDown size={18} /> Summary report (PDF)</a>
              <a className="sc-link" href={withBasePath(SAMPLE_CSV)} download><Table2 size={18} /> Sample data (CSV)</a>
            </div>
          </div>
          <DemandProfile />
        </div>
      </section>

      <section className="sc-shell sc-section">
        <p className="sc-eyebrow">Field scope</p>
        <h2 className="sc-heading">What to include in a request for quote</h2>
        <div className={styles.points}>
          {items.map(([Icon, label, text]) => (
            <div key={label}>
              <Icon size={30} strokeWidth={1.7} aria-hidden="true" />
              <h3>{label}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <div><Link href="/tools/electrical-load-letter-template/" className="sc-link mb-5" prefetch={false}>Prepare a utility load letter worksheet <ArrowRight size={17} /></Link></div>
        <div><Link href="/tools/interval-data-analyzer/" className="sc-link mb-5" prefetch={false}>Compare 24 charging start times on the sample or your own CSV <ArrowRight size={17} /></Link></div>
        <div><Link href="/tools/interval-data-analyzer/#five-minute-demand" className="sc-link mb-5" prefetch={false}>Convert five-minute PEL 103 readings to quarter-hour demand <ArrowRight size={17} /></Link></div>
        <div><Link href="/pel-control/" className="sc-link mb-5" prefetch={false}>Explore PEL Control: our free iOS &amp; iPadOS companion app for AEMC PEL 103 loggers <ArrowRight size={17} /></Link></div>
        <Link href={PLANNER_URL} className="sc-link mb-5" prefetch={false}>Plan a 30-day monitoring window <ArrowRight size={17} /></Link>
        <div><Link href="/electrical-load-studies/case-studies/" className="sc-link mb-5" prefetch={false}>See how gaps changed a measured peak comparison <ArrowRight size={17} /></Link></div>
        <p className={styles.note}><strong>Scope boundary.</strong> For measured demand under NEC 220.87, confirm the applicable code edition, acceptable data and any seasonal or occupancy adjustments with the engineer of record and reviewing authority. Field monitoring does not include a stamped engineering calculation or guarantee permit acceptance.</p>
      </section>
      <section className={`sc-section ${styles.example}`} id="request">
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">Project template</p>
            <h2 className="sc-heading">Request field pricing</h2>
            <p className="sc-intro">Copy this request into a bid package or open an email to our office. Replace the brackets and attach any drawings you’re authorized to share.</p>
            <a className="sc-link" href={`mailto:${contact.email}?subject=Load%20study%20scope`}>{contact.email}</a>
            <div><Link className="sc-link" href={STUDY_QUOTE} prefetch={false}>Use the online quote form <ArrowRight size={17} /></Link></div>
          </div>
          <ScopeRequest email={contact.email} />
        </div>
      </section>
      <div className={`sc-shell flex flex-wrap items-center justify-between gap-4 ${styles.back}`}>
        <Link href={STUDY_URL} prefetch={false} className="sc-link"><ArrowLeft size={18} /> Electrical load studies in Los Angeles</Link>
        <Link href="/about-us/#contractor-details" prefetch={false} className="sc-link">License and contractor details <ArrowRight size={18} /></Link>
      </div>
    </main>
  );
}
