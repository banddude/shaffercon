import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Building2, Factory, FileDown, House, Landmark, Plus } from "lucide-react";
import { DemandProfile } from "@/app/components/DemandProfile";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceLandingSchema } from "@/app/components/schemas/ServiceLandingSchema";
import { ASSET_PATH, ENGINEER_URL, PARTNER_SPEC_SHEET_PDF, PLANNER_URL, SAMPLE_30_DAY_REPORT_PDF, STUDY_URL, withBasePath } from "@/app/config";
import { EngineerBand, StudyActions } from "../StudyResources";
import regions from "../regions.json";
import utilities from "../utilities.json";
import verticals from "../verticals.json";
import styles from "../Study.module.css";

interface RegionPageData {
  slug: string;
  regionName: string;
  shortName: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  answerCapsule?: string;
  utilities: string;
  cities: string;
  utilityNote: string;
  ahjHeading?: string;
  ahjIntro?: string;
  matrixHeaders?: string[];
  matrixRows?: string[][];
  localNotes?: Array<{ title: string; text: string }>;
  sectors: Array<{ title: string; text: string }>;
  faqs: Array<{ question: string; answer: string }>;
}

const allPages: RegionPageData[] = [...regions, ...verticals, ...utilities];
type Props = { params: Promise<{ region: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => allPages.map(({ slug }) => ({ region: slug }));

const articleFor = (label: string) => (/^[aeiou]/i.test(label.trim()) ? "an" : "a");
const SUBMITTAL_GUIDE_URL = "/industry-insights/ladwp-sce-sdge-30-day-electrical-load-study-submittal-guide/";

const icons = [Building2, Factory, Landmark, House];
const steps = [
  ["Define the scope", "Share the site address, utility provider, proposed equipment and any engineer or plan-check comments so we confirm the exact monitoring points."],
  ["30-day field recording", "Our licensed California C-10 technicians install calibrated Chauvin Arnoux PEL 103 loggers and capture continuous 15-minute interval readings across 30 full days (2,880 readings per point)."],
  ["Clean engineer handoff", "We remove the equipment and deliver gap-checked 15-minute CSV data, peak-demand timing summaries and PDF documentation ready for your engineer, building department or utility."],
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region } = await params;
  const r = allPages.find((item) => item.slug === region);
  if (!r) notFound();
  const url = `https://shaffercon.com${STUDY_URL}${r.slug}/`;
  const images = [{
    url: ASSET_PATH("/images/services/la-electrical-load-study.jpg"),
    width: 1200,
    height: 630,
    alt: `${r.regionName} 30-day electrical load studies from Shaffer Construction.`,
  }];
  return {
    title: { absolute: r.title },
    description: r.description,
    alternates: { canonical: url },
    openGraph: {
      title: r.title,
      description: r.description,
      url,
      siteName: "Shaffer Construction",
      type: "website",
      locale: "en_US",
      images,
    },
    twitter: { card: "summary_large_image", title: r.title, description: r.description, images },
  };
}

export default async function RegionalLoadStudyPage({ params }: Props) {
  const { region } = await params;
  const r = allPages.find((item) => item.slug === region);
  if (!r) notFound();
  const url = `https://shaffercon.com${STUDY_URL}${r.slug}/`;
  const isVertical = verticals.some((item) => item.slug === r.slug);
  const otherRegions = regions.filter((item) => item.slug !== r.slug).slice(0, 7);
  const otherUtilities = utilities.filter((item) => item.slug !== r.slug);
  const otherVerticals = verticals.filter((item) => item.slug !== r.slug);
  const capsuleText =
    r.answerCapsule ||
    `Under NEC/CEC 220.87, a compliant 30-day electrical load study in ${r.regionName} verifies existing service capacity using (Peak Demand × 1.25) + New Load ≤ Service Rating. Shaffer Construction (CSLB #994593) installs calibrated PEL 103 loggers for 2,880 continuous 15-minute intervals and delivers gap-checked CSV and PDF reports formatted for ${r.utilities} and local AHJ plan check.`;

  return (
    <main className="sc-light">
      <ServiceLandingSchema
        name={`Electrical load studies in ${r.regionName}`}
        url={url}
        description={r.description}
      />
      <FAQPageSchema faqs={r.faqs} />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Electrical load studies", href: STUDY_URL },
          { label: r.shortName },
        ]}
      />
      <section className={`sc-dark sc-section ${styles.hero}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">{r.eyebrow}</p>
            <h1 className="sc-display">{r.h1}</h1>
            <aside className={styles.capsule} aria-label="NEC 220.87 quick answer">
              <p className={styles.capsuleLabel}>NEC 220.87 Quick Reference</p>
              <p>{capsuleText}</p>
            </aside>
            <p className="sc-intro">{r.intro}</p>
            <StudyActions />
            <Link prefetch={false} href={ENGINEER_URL} className={`sc-link ${styles.engineerLink}`}>
              Specifying a study? Scope sheet &amp; sample CSV for engineers <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className={styles.preview}>
            <DemandProfile />
            <div className="sc-actions">
              <a className="sc-link" href={withBasePath(SAMPLE_30_DAY_REPORT_PDF)} download>
                <FileDown size={17} /> Download 3-page sample NEC 220.87 report (PDF)
              </a>
              <Link prefetch={false} className="sc-link" href={`${ENGINEER_URL}#example`}>
                Sample CSV &amp; specs <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label={`${r.shortName} load study resources`} className={styles.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="/tools/nec-220-87-checker/">NEC 220.87 checker <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href={SUBMITTAL_GUIDE_URL}>Utility submittal guide <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href={PLANNER_URL}>30-day planner <ArrowUpRight size={16} /></Link>
          <Link prefetch={false} href="/tools/interval-data-analyzer/">Test a meter CSV</Link>
          <Link prefetch={false} href={STUDY_URL}>Los Angeles hub</Link>
          <Link prefetch={false} href="#questions">Common questions</Link>
        </div>
      </nav>

      <section className="sc-section sc-shell" id="projects">
        <aside className={styles.records} aria-label={`${r.shortName} utility coordination`}>
          <div>
            <h2>Local utility coverage: {r.utilities}</h2>
            <p>{r.utilityNote}</p>
            <p><strong>Cities served:</strong> {r.cities}.</p>
          </div>
          <Link className="sc-link" prefetch={false} href="/tools/nec-220-87-checker/">
            Check NEC 220.87 headroom <ArrowRight size={18} />
          </Link>
        </aside>
        <p className="sc-eyebrow">Where we monitor in {r.shortName}</p>
        <h2 className="sc-heading">What are you adding?</h2>
        <div className={styles.projects}>
          {r.sectors.map((sector, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <article key={sector.title}>
                <Icon size={32} strokeWidth={1.75} aria-hidden="true" />
                <h3>{sector.title}</h3>
                <p>{sector.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {r.ahjHeading && (
        <section className="sc-section sc-shell" id="local-submittals">
          <p className="sc-eyebrow">Local utility &amp; AHJ submittals</p>
          <h2 className="sc-heading">{r.ahjHeading}</h2>
          {r.ahjIntro && <p className="sc-intro">{r.ahjIntro}</p>}
          {r.matrixHeaders && r.matrixRows && (
            <div className={styles.matrixWrap} role="region" aria-label={`${r.shortName} utility and permitting matrix`} tabIndex={0}>
              <table className={styles.matrix}>
                <thead>
                  <tr>
                    {r.matrixHeaders.map((header) => (
                      <th key={header} scope="col">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.matrixRows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, idx) => (
                        <td key={idx}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {r.localNotes && r.localNotes.length > 0 && (
            <div className={styles.localNotes}>
              {r.localNotes.map((note) => (
                <article key={note.title}>
                  <h3>{note.title}</h3>
                  <p>{note.text}</p>
                </article>
              ))}
            </div>
          )}
          <div className="sc-actions">
            <Link prefetch={false} href="/tools/nec-220-87-checker/" className="sc-button">
              Run NEC 220.87 eligibility check <ArrowRight size={17} />
            </Link>
            <a href={withBasePath(SAMPLE_30_DAY_REPORT_PDF)} download className="sc-link">
              <FileDown size={17} /> Download sample 30-day load study PDF
            </a>
            <Link prefetch={false} href={SUBMITTAL_GUIDE_URL} className="sc-link">
              Read the LADWP, SCE &amp; SDG&amp;E submittal guide <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
      )}

      <section className={`sc-section ${styles.process}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">From mobilization to report</p>
            <h2 className="sc-heading">30-day NEC 220.87 monitoring</h2>
            <p className="sc-intro">
              Because a 30-day field study only requires two site visits—day-one logger clamp and day-thirty removal—we mobilize cleanly across {r.regionName} for commercial, industrial, HOA and residential electrical capacity verification.
            </p>
            <div className="sc-actions">
              <Link href="/tools/nec-220-87-checker/" className="sc-link" prefetch={false}>
                Check NEC 220.87 formula &amp; utility checklist <ArrowRight size={17} />
              </Link>
              <Link href="/electrical-load-studies/case-studies/" className="sc-link" prefetch={false}>
                See real anonymized load study findings <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <ol className={styles.steps}>
            {steps.map(([heading, text], index) => (
              <li key={heading}>
                <span aria-hidden="true">0{index + 1}</span>
                <div>
                  <h3>{heading}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <EngineerBand />

      <section id="questions" className={`sc-shell sc-section ${styles.questions}`}>
        <div>
          <p className="sc-eyebrow">Before you book</p>
          <h2 className="sc-heading">{r.shortName} load study questions</h2>
        </div>
        <div>
          {r.faqs.map(({ question, answer }) => (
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
            <h2 className="sc-heading">Book {articleFor(r.shortName)} {r.shortName} load study</h2>
            <p className="sc-intro">
              Send the site address, panel count and deadline. We confirm mobilization dates, 15-minute CSV format and fixed pricing upfront.
            </p>
            <StudyActions />
          </div>
          <div className={styles.guides}>
            <h3>NEC 220.87 tools, sample PDF &amp; submittal guides</h3>
            <Link href="/tools/nec-220-87-checker/" prefetch={false}>
              NEC 220.87 load study eligibility checker <ArrowUpRight size={17} />
            </Link>
            <a href={withBasePath(SAMPLE_30_DAY_REPORT_PDF)} download>
              Download sample 30-day NEC 220.87 report (PDF) <FileDown size={17} />
            </a>
            <a href={withBasePath(PARTNER_SPEC_SHEET_PDF)} download>
              Download C-10 field metering partner spec sheet (PDF) <FileDown size={17} />
            </a>
            <Link href={SUBMITTAL_GUIDE_URL} prefetch={false}>
              LADWP, SCE &amp; SDG&amp;E 30-day submittal guide <ArrowUpRight size={17} />
            </Link>
            <h3>California municipal utility load studies</h3>
            {otherUtilities.map((item) => (
              <Link href={`${STUDY_URL}${item.slug}/`} prefetch={false} key={item.slug}>
                {item.regionName} load studies <ArrowUpRight size={17} />
              </Link>
            ))}
            <h3>{isVertical ? "Load studies by California region" : "Other California load study regions"}</h3>
            <Link href={STUDY_URL} prefetch={false}>
              Los Angeles County load studies <ArrowUpRight size={17} />
            </Link>
            {otherRegions.map((item) => (
              <Link href={`${STUDY_URL}${item.slug}/`} prefetch={false} key={item.slug}>
                {item.regionName} load studies <ArrowUpRight size={17} />
              </Link>
            ))}
            <h3>Load studies by building type</h3>
            {otherVerticals.map((item) => (
              <Link href={`${STUDY_URL}${item.slug}/`} prefetch={false} key={item.slug}>
                {item.regionName} <ArrowUpRight size={17} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
