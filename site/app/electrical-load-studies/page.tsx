import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Building2, Factory, House, Landmark, Plus } from "lucide-react";
import { DemandProfile } from "@/app/components/DemandProfile";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceLandingSchema } from "@/app/components/schemas/ServiceLandingSchema";
import { ASSET_PATH, ENGINEER_URL, STUDY_URL } from "@/app/config";
import { EngineerBand, StudyActions } from "./StudyResources";
import styles from "./Study.module.css";

const title = "Electrical Load Studies in Los Angeles | 30-Day Monitoring";
const description = "Request electrical load monitoring in Los Angeles. Get peak demand, a PDF report and CSV data for commercial buildings, industrial sites, HOAs and homes.";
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
    answer: "The biggest factors are the number of monitoring points, site access, recording duration and report requirements. A single accessible main and several tenant panels are different scopes. Share what you know and we’ll confirm the work and price before scheduling.",
  },
  {
    question: "Can I use the results for LADBS, LADWP or Southern California Edison?",
    answer: "Send the plan check comment or utility request. We’ll review which equipment, dates, readings and report format the reviewer wants. The reviewing agency or utility decides what it will accept, and may require additional calculations or a professional engineer’s seal.",
  },
];

const guides = [
  ["electrical-load-study-cost-los-angeles", "What affects the cost of a load study?"],
  ["electrical-load-studies-what-they-are-los-angeles", "Who evaluates electrical capacity?"],
  ["a-closer-look-at-our-load-study-services-and-why-your-ev-business-needs-them", "Planning commercial EV charging"],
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
            <p className="sc-intro">Can your existing service support new equipment? We measure peak demand at your main switchboard, feeder or panel so you can plan a tenant build-out, machinery upgrade or EV installation.</p>
            <StudyActions />
            <Link prefetch={false} href={ENGINEER_URL} className={`sc-link ${styles.engineerLink}`}>Specifying a study? Resources for engineers <ArrowUpRight size={17} /></Link>
          </div>
          <div className={styles.preview}>
            <DemandProfile />
            <Link prefetch={false} className="sc-link" href={`${ENGINEER_URL}#example`}>
              Get the sample report and CSV <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
      <section className="sc-section sc-shell" id="projects">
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
      <EngineerBand />
      <section className={`sc-shell sc-section ${styles.questions}`}>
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
            {guides.map(([slug, label]) => (
              <Link href={`/industry-insights/${slug}/`} prefetch={false} key={slug}>{label} <ArrowUpRight size={17} /></Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
