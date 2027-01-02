import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Building2, Factory, FileDown, House, Landmark, Plus } from "lucide-react";
import { DemandProfile } from "@/app/components/DemandProfile";
import { YouTubeVideoSection } from "@/app/components/YouTubeEmbed";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import JobProof from "@/app/_work/JobProof";
import { ServiceLandingSchema } from "@/app/components/schemas/ServiceLandingSchema";
import { ASSET_PATH, ENGINEER_URL, PARTNER_SPEC_SHEET_PDF, PLANNER_URL, SAMPLE_30_DAY_REPORT_PDF, STUDY_URL, withBasePath } from "@/app/config";
import { EngineerBand, StudyActions } from "./StudyResources";
import regions from "./regions.json";
import utilities from "./utilities.json";
import verticals from "./verticals.json";
import styles from "./Study.module.css";

const title = "Electrical Load Studies in Los Angeles | 30-Day Monitoring";
const description = "Shaffer Construction performs 30-day electrical load studies in Los Angeles. Monitor service, feeder or panel demand. See a sample report and request a quote.";
const url = `https://shaffercon.com${STUDY_URL}`;

const images = [{
  url: ASSET_PATH("/images/services/la-electrical-load-study.jpg"), width: 1200, height: 630,
  alt: "Los Angeles electrical load studies from Shaffer Construction. Simulated demand over one day.",
}];

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, siteName: "Shaffer Construction",
    type: "website", locale: "en_US", images,
  },
  twitter: { card: "summary_large_image", title, description, images },
};

const projects = [
  {
    title: "Commercial buildings", Icon: Building2,
    text: "Adding a tenant, kitchen or HVAC unit? Measure demand on the service and the feeder that will supply the new space.",
  },
  {
    title: "Industrial facilities", Icon: Factory,
    text: "Plan for new machinery, refrigeration or a production line. Include busy shifts and normal equipment cycles in the recording window.",
  },
  {
    title: "HOAs & apartments", Icon: Landmark,
    text: "Before approving more EV chargers, identify which garages, meters and shared panels serve the proposed parking spaces.",
  },
  {
    title: "Homes", Icon: House,
    text: "Planning an ADU, heat pump or EV charger? Ask whether a panel review or load calculation can answer the question first.",
  },
];

const steps = [
  ["Define the scope", "Tell us the address, what you’re adding and who needs the results. If you have a plan check comment, equipment list or one-line diagram, send it along."],
  ["Record demand", "We coordinate access, install the loggers and record demand over an agreed period. A 30-day study can use 15-minute intervals to capture changes across shifts and weekends."],
  ["Review the findings", "We remove the equipment and summarize the measured peaks and timing. Ask for the underlying CSV data, a PDF report and a capacity review for the proposed load."],
];

const faqs = [
  {
    question: "What is an electrical load study?",
    answer: "A measured load study records how much power a building, feeder or panel draws over time. It shows when demand peaks. Your project team can compare those readings with the equipment ratings and proposed loads when evaluating an upgrade.",
  },
  {
    question: "What’s the difference between a load calculation and a load study?",
    answer: "A load calculation estimates demand from equipment ratings and applicable code rules. A load study measures demand over time while the site operates. An engineer can use both when assessing new equipment on an existing service.",
  },
  {
    question: "Can I use my utility bill instead of installing a logger?",
    answer: "A monthly energy total in kWh does not show peak demand in kW. Ask your utility for demand history and check the meter, date range and interval with your reviewer. Even detailed whole-building records may leave a question about a specific tenant or garage feeder.",
  },
  {
    question: "Can a load study tell me how many EV chargers will fit?",
    answer: "The recordings show existing demand when vehicles are likely to charge. Your designer also needs the input power per port, simultaneous charging schedule, any load controls and the ratings of the equipment feeding the chargers. The peak reading alone cannot establish a safe charger count.",
  },
  {
    question: "Do I need an electrician or an electrical engineer?",
    answer: "A licensed electrical contractor can coordinate access, install monitoring equipment and document demand. For a building-wide design, multiple interconnected services or a required engineering stamp, involve your electrical engineer early. We can collect the field data they specify. A signed or sealed design is a separate scope.",
  },
  {
    question: "Is a 30-day load study always required?",
    answer: "No. A calculation or existing demand records may be enough. For projects using the measured demand method under NEC 220.87, your engineer or plan reviewer can confirm the applicable code edition, required duration, recording interval and seasonal adjustments. A short diagnostic recording may not meet a permit requirement.",
  },
  {
    question: "Can you quote multiple panels or after-hours access?",
    answer: "Yes. List each service, feeder or panel and tell us which points need to be monitored at the same time. Include the building’s permitted access hours and who can open the electrical room for installation and removal. We’ll confirm scheduling, equipment availability and any outage needs before work starts.",
  },
  {
    question: "How long will it take to get a report?",
    answer: "For a 30-day recording, allow the full monitoring window plus time to arrange access, install and remove the loggers, and prepare the report. Send your deadline before scheduling. If the building is on reduced hours or shutting down, tell us so we can plan a representative period.",
  },
  {
    question: "How much does a load study cost?",
    answer: "A 30-day study of one switchboard or panel was $2,100 on each of our last four jobs that size. The biggest factors are the number of monitoring points, site access, recording duration and report requirements. A single accessible main and several tenant panels are different scopes. Share what you know and we’ll confirm the work and price before scheduling.",
  },
  {
    question: "Can I use the results for LADBS, LADWP or Southern California Edison?",
    answer: "Send the plan check comment or utility request. We’ll review which equipment, dates, readings and report format the reviewer wants. The reviewing agency or utility decides what it will accept, and may require additional calculations or a professional engineer’s seal.",
  },
];

const guides = [
  ["electrical-load-study-cost-los-angeles", "What affects the cost of a load study?"],
  ["electrical-load-studies-what-they-are-los-angeles", "Load letters, calculations and field studies"],
  ["a-closer-look-at-our-load-study-services-and-why-your-ev-business-needs-them", "EV charger load calculation example"],
  ["exploring-shaffer-constructions-load-study-services-in-la", "Panel upgrades and EV charger capacity"],
];

export default function LoadStudies() {
  return (
    <main className="sc-light">
      <ServiceLandingSchema name="Electrical load studies in Los Angeles" url={url} description={description} />
      <FAQPageSchema faqs={faqs} />
      <BreadcrumbSchema items={[{ label: "Home", href: "/" }, { label: "Electrical load studies" }]} />
      <section className={`sc-dark sc-section ${styles.hero}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">Shaffer Construction · C-10 #994593</p>
            <h1 className="sc-display">Electrical load studies in Los Angeles</h1>
            <p className="sc-intro">Shaffer Construction measures how much power your building draws and when demand peaks. Get a 30-day load study at the main, feeder or panel before adding EV chargers, HVAC or a new tenant.</p>
            <StudyActions />
            <Link prefetch={false} href={ENGINEER_URL} className={`sc-link ${styles.engineerLink}`}>Specifying a study? Resources for engineers <ArrowUpRight size={17} /></Link>
          </div>
          <div className={styles.preview}>
            <DemandProfile />
            <div className="sc-actions">
              <a className="sc-link" href={withBasePath(SAMPLE_30_DAY_REPORT_PDF)} download>
                <FileDown size={17} /> Download 3-page sample NEC 220.87 report (PDF)
              </a>
              <Link prefetch={false} className="sc-link" href={`${ENGINEER_URL}#example`}>
                Sample CSV &amp; engineer specs <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <nav aria-label="Load study resources" className={styles.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/nec-220-87-checker/">NEC 220.87 eligibility <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/tools/green-button-load-study-calculator/">Green Button CSV calculator <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/tools/load-study-checker/">Do I need a study? <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href={PLANNER_URL}>30-day planner <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/tools/interval-data-analyzer/">Test a meter CSV</Link>
          <Link prefetch={false} href="/pel-control/">PEL Control iOS app <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="#field-work">Project examples</Link>
          <Link prefetch={false} href="/industry-insights/electrical-load-study-cost-los-angeles/">Cost guide</Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>
      <section className="sc-section sc-shell" id="projects">
        <aside className={styles.records} aria-label="Utility records">
          <div>
            <h2>Have a power bill or meter download?</h2>
            <p>A monthly kWh total tells you how much energy you used. To check a peak, look for measured demand in kW or readings with timestamps. For a garage feeder, first check whether the meter also covers the rest of the building.</p>
          </div>
          <Link className="sc-link" prefetch={false} href="/tools/load-study-checker/">Check my records <ArrowRight size={18} /></Link>
        </aside>
        <p className="sc-eyebrow">Where we monitor</p>
        <h2 className="sc-heading">What are you adding?</h2>
        <div className={styles.projects}>
          {projects.map(({ title, Icon, text }) => (
            <article key={title}>
              <Icon size={32} strokeWidth={1.75} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className={`sc-section ${styles.process}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">From site visit to report</p>
            <h2 className="sc-heading">30-day load monitoring</h2>
            <p className="sc-intro">If your engineer requested a 30-day load study under NEC 220.87, send the scope and any existing demand records. We’ll check what’s missing before recommending field monitoring.</p>
            <Link href="/industry-insights/electrical-load-study-cost-los-angeles/" className="sc-link" prefetch={false}>See what affects pricing <ArrowRight size={17} /></Link>
          </div>
          <ol className={styles.steps}>
            {steps.map(([heading, text], index) => (
              <li key={heading}><span aria-hidden="true">0{index + 1}</span><div><h3>{heading}</h3><p>{text}</p></div></li>
            ))}
          </ol>
        </div>
      </section>
      <section id="field-work" className="sc-shell sc-section">
        <p className="sc-eyebrow">From our field work</p>
        <h2 className="sc-heading">Three load study examples</h2>
        <p className="sc-intro">These are real project scopes. Our downloadable examples use simulated data. See the separate field studies for comparisons based on measured readings.</p>
        <div className="sc-actions"><Link href="/electrical-load-studies/case-studies/" className="sc-link" prefetch={false}>See two real load studies and what their peak readings missed →</Link></div>
        <div className={styles.cases}>
          <article>
            <h3>30-day feeder monitoring</h3>
            <p>We recorded the main feeders of a distribution panel at 15-minute intervals. The scope also included checking the fuse size at the main switchboard. A demand trace alone can’t tell the designer which fuse is installed.</p>
          </article>
          <article>
            <h3>Three panels over seven days</h3>
            <p>One client needed a week of 15-minute readings for each of three panels. Separate reports let the team compare individual loads. A short recording like this serves a different purpose from a required 30-day study.</p>
          </article>
          <article>
            <h3>Monitoring plus a route check</h3>
            <p>Alongside a 30-day study, we reviewed the proposed conduit path from the panel to the front of the building. The team needed to know both what the feeder carried and how the new circuit could reach its destination.</p>
          </article>
        </div>
        <div className="sc-actions">
          <Link href={PLANNER_URL} prefetch={false} className="sc-button">Plan a 30-day study <ArrowRight size={17} /></Link>
          <Link href="/about-us/#contractor-details" prefetch={false} className="sc-link">Check our contractor details <ArrowUpRight size={17} /></Link>
        </div>
      </section>
      <JobProof id="study" />

      <EngineerBand />
      <YouTubeVideoSection
        id="videos"
        eyebrow="Watch · @shaffercon"
        heading="Electrical load studies explained in 75 seconds"
        intro="See how 30-day NEC 220.87 load monitoring works on Los Angeles apartment EV projects and why monthly LADWP or SCE kWh bills often fall short in plan check."
        videos={[
          {
            id: "BkIzvO6PtMs",
            title: "What Is an Electrical Load Study? EV Chargers in Los Angeles Apartments",
            description:
              "Which panel feeds the garage? See how continuous 30-day load monitoring profiles Los Angeles multifamily EV capacity under NEC 220.87 before ordering a switchgear upgrade.",
            thumbnailUrl: "https://shaffercon.com/images/services/la-electrical-load-study.jpg",
            uploadDate: "2027-01-02T09:51:23+00:00",
            duration: "PT1M8S",
            durationLabel: "1:08 · Load study walkthrough",
          },
          {
            id: "dE7XTJSTcbs",
            title: "Can LADWP or Edison Bills Replace an Electrical Load Study in LA?",
            description:
              "Find out when 12 months of LADWP or Southern California Edison 15-minute demand records qualify under NEC 220.87—and when plan check requires a calibrated 30-day logger.",
            thumbnailUrl: "https://shaffercon.com/images/field/metermain-960.webp",
            uploadDate: "2027-01-02T09:54:49+00:00",
            duration: "PT1M16S",
            durationLabel: "1:16 · Utility bills vs. 30-day study",
          },
        ]}
      />
      <section id="questions" className={`sc-shell sc-section ${styles.questions}`}>
        <div>
          <p className="sc-eyebrow">Before you book</p>
          <h2 className="sc-heading">Load study questions</h2>
        </div>
        <div>
          {faqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question} <Plus size={21} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section className={`sc-section ${styles.process}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <h2 className="sc-heading">Get a load study quote</h2>
            <p className="sc-intro">Start with the site address and what you plan to add. You can send the drawings later.</p>
            <StudyActions />
          </div>
          <div className={styles.guides}>
            <h3>Planning guides</h3>
            <Link href="/pel-control/" prefetch={false}>PEL Control iOS &amp; iPadOS app for AEMC PEL 103 loggers <ArrowUpRight size={17} /></Link>
            <Link href="/power-quality-harmonic-studies/" prefetch={false}>California Power Quality &amp; IEEE 519 Harmonic Studies (H1–H50, PF &amp; sags) <ArrowUpRight size={17} /></Link>
            <Link href="/electrical-load-studies/generator-sizing-studies-california/" prefetch={false}>NEC 702 Standby Generator &amp; Microgrid Sizing Studies (California) <ArrowUpRight size={17} /></Link>
            <Link href="/electrical-load-studies/tenant-submetering-bill-audit-california/" prefetch={false}>Commercial Utility Bill Dispute &amp; Tenant Allocation Audits <ArrowUpRight size={17} /></Link>
            <Link href="/electrical-load-studies/cre-electrical-due-diligence-california/" prefetch={false}>CRE Pre-Purchase &amp; Pre-Lease Electrical Due Diligence Studies <ArrowUpRight size={17} /></Link>
            <Link href="/electrical-load-studies/energy-audit-mv-logging-california/" prefetch={false}>Pre &amp; Post Energy Audit M&amp;V Electrical Logging (ESCOs &amp; Rebates) <ArrowUpRight size={17} /></Link>
            <Link href="/tools/generator-demand-sizing-calculator/" prefetch={false}>Free Generator Sizing &amp; Demand-Charge Shaving Calculator <ArrowUpRight size={17} /></Link>
            <Link href="/tools/power-quality-harmonics-checker/" prefetch={false}>Free IEEE 519 Harmonics &amp; Power Factor Penalty Checker <ArrowUpRight size={17} /></Link>
            <Link href="/tools/nec-220-87-checker/" prefetch={false}>NEC 220.87 eligibility &amp; permit checker <ArrowUpRight size={17} /></Link>
            <Link href="/tools/green-button-load-study-calculator/" prefetch={false}>California Green Button CSV to NEC 220.87 calculator <ArrowUpRight size={17} /></Link>
            <Link href="/tools/electrical-load-letter-template/" prefetch={false}>Free load letter worksheet <ArrowUpRight size={17} /></Link>
            {guides.map(([slug, label]) => (
              <Link href={`/industry-insights/${slug}/`} prefetch={false} key={slug}>{label} <ArrowUpRight size={17} /></Link>
            ))}
            <h3>Load studies by building type</h3>
            {verticals.map((v) => (
              <Link href={`${STUDY_URL}${v.slug}/`} prefetch={false} key={v.slug}>
                {v.regionName} <ArrowUpRight size={17} />
              </Link>
            ))}
            <h3>Downloadable sample &amp; partner PDFs</h3>
            <a href={withBasePath(SAMPLE_30_DAY_REPORT_PDF)} download>
              Sample 30-day NEC 220.87 load study report (3-page PDF) <FileDown size={17} />
            </a>
            <a href={withBasePath(PARTNER_SPEC_SHEET_PDF)} download>
              White-label C-10 field metering &amp; EV partner spec sheet (PDF) <FileDown size={17} />
            </a>
            <h3>California municipal utility load studies</h3>
            {utilities.map((u) => (
              <Link href={`${STUDY_URL}${u.slug}/`} prefetch={false} key={u.slug}>
                {u.regionName} load studies <ArrowUpRight size={17} />
              </Link>
            ))}
            <h3>Southern &amp; Central California coverage</h3>
            {regions.map((r) => (
              <Link href={`${STUDY_URL}${r.slug}/`} prefetch={false} key={r.slug}>
                {r.regionName} load studies <ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
