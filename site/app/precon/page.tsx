import { BidServices } from '@/app/_work/Scope';
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Phone, Plus } from "lucide-react";
import { getSiteConfig } from "@/lib/db";
import {
  ASSET_PATH,
  ENGINEER_URL,
  PRECON_QUOTE,
  PRECON_URL,
  telHref,
} from "@/app/config";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { FAQPageSchema } from "@/app/components/schemas/FAQPageSchema";
import { ServiceLandingSchema } from "@/app/components/schemas/ServiceLandingSchema";
import PreconInteractive from "./PreconInteractive";
import styles from "./Precon.module.css";

const title = "Electrical Pre-Construction, CAD Drafting & BIM | Shaffer Construction";
const description =
  "Los Angeles electrical estimating, quantity takeoffs, CAD shop drawings, 3D BIM coordination, prefab spool sheets and total station layout for contractors.";
const url = `https://shaffercon.com${PRECON_URL}`;

const images = [
  {
    url: ASSET_PATH("/images/services/precon-cad-bim.jpg"),
    width: 1200,
    height: 630,
    alt: "Electrical pre-construction, CAD shop drawings and 3D BIM coordination from Shaffer Construction",
  },
];

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    siteName: "Shaffer Construction",
    type: "website",
    locale: "en_US",
    images,
  },
  twitter: { card: "summary_large_image", title, description, images },
};

const faqs = [
  {
    question: "Who are your pre-construction and CAD drafting services built for?",
    answer:
      "We support electrical contractors, general contractors, design-build teams and commercial property owners who need submittal-ready shop drawings, 3D BIM coordination, prefabrication spool sheets, takeoffs or robotic total station layout files without tying up field supervision.",
  },
  {
    question: "What file formats do you work in and deliver?",
    answer:
      "Depending on your project requirements, we deliver native AutoCAD (.DWG), Revit (.RVT), Navisworks (.NWD and .NWC), plotted submittal sheets (.PDF), takeoff workbooks (.XLSX) and coordinate point files (.CSV) formatted for Trimble and robotic total stations.",
  },
  {
    question: "Do you offer power-system calculation studies or PE-stamped engineering reports?",
    answer:
      "No. Formal third-party engineering calculations such as short-circuit, protective device coordination and arc-flash studies require a licensed Professional Engineer seal. We focus strictly on contractor pre-construction deliverables: CAD drafting, shop drawings, 3D clash coordination, spooling, takeoffs and field layout files prepared from engineer-of-record documents.",
  },
  {
    question: "Can you draft from hand redlines, PDF permit sets or field measurements?",
    answer:
      "Yes. Send marked-up PDFs, equipment submittals, one-line redlines or field dimensions and we will convert them into clean, layered CAD drawings or as-built record sets matching your title block and submittal standards.",
  },
  {
    question: "Do we have to hire Shaffer Construction for the field installation?",
    answer:
      "No. Outside electrical contractors hire us strictly for drafting, BIM coordination, spooling, takeoff or layout packages under their own title block. For Greater Los Angeles projects where you also need a licensed C-10 crew, we can quote field installation or measured load monitoring separately.",
  },
  {
    question: "How do you price pre-construction and drafting scopes?",
    answer:
      "Send your current drawing set, the rooms or systems in scope and your submittal deadline. We review the sheet count, required LOD and coordination schedule up front and return a fixed-scope quote before any drafting begins.",
  },
];

export default function PreconPage() {
  const { contact } = getSiteConfig();

  return (
    <main className="sc-light">
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Pre-construction & CAD" },
        ]}
      />
      <ServiceLandingSchema
        name="Electrical Pre-Construction, CAD Drafting & BIM Coordination"
        description={description}
        url={url}
      />
      <FAQPageSchema faqs={faqs} />

      {/* Dark Hero Band matching shaffercon.com */}
      <section className={`sc-dark ${styles.hero}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">Los Angeles · CSLB #994593 · C-10, A &amp; B</p>
            <h1 className="sc-display">
              Electrical pre-construction &amp; CAD drafting
            </h1>
            <p className="sc-intro">
              Get an electrical estimate, a quantity takeoff or drawings for your crew. We also prepare coordinated BIM models, prefab spool sheets and total station layout files.
            </p>
            <div className="sc-actions">
              <Link className="sc-button" prefetch={false} href={PRECON_QUOTE}>
                Request pre-con pricing <ArrowRight size={18} />
              </Link>
              <a className="sc-button sc-button--outline" href={telHref(contact.phone)}>
                <Phone size={18} /> {contact.phone}
              </a>
            </div>
          </div>

          <div className={styles.rail}>
            <h2>Built for electrical contractors</h2>
            <p>
              Hand off CAD submittals, Navisworks clash resolution, rack spooling and layout point prep while keeping your foremen focused on production.
            </p>
            <div className={styles.formats} aria-label="Supported native deliverable formats">
              {[".DWG", ".RVT", ".NWD", ".PDF", ".CSV", ".XLSX"].map((fmt) => (
                <span key={fmt} className={styles.formatBadge}>
                  {fmt}
                </span>
              ))}
            </div>
            <div className={styles.railLinks}>
              <a href="#deliverables" className="sc-link">
                Explore 5 pre-con deliverables <span>Catalog</span>
              </a>
              <a href="#sheet-preview" className="sc-link">
                Inspect coordinated CAD layers <span>E-401</span>
              </a>
              <a href="#request" className="sc-link">
                Build a bid-package RFQ <span>Template</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <BidServices />
      <PreconInteractive email={contact.email} />

      {/* FAQ Accordion matching Study_questions */}
      <section className="sc-shell sc-section">
        <div className={styles.questions}>
          <div>
            <p className="sc-eyebrow">Questions</p>
            <h2 className="sc-heading">Pre-construction &amp; drafting FAQs</h2>
            <p className="sc-intro">
              Need measured field demand data for an engineer&apos;s design instead? Visit our{" "}
              <Link href={ENGINEER_URL} prefetch={false} className="underline">
                load monitoring resources for engineers
              </Link>
              .
            </p>
          </div>
          <div>
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={20} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className={`sc-shell flex flex-wrap items-center justify-between gap-4 ${styles.back}`}>
        <Link href="/commercial-service/" prefetch={false} className="sc-link">
          <ArrowLeft size={18} /> Commercial electrical services
        </Link>
        <Link href="/about-us/#contractor-details" prefetch={false} className="sc-link">
          License and contractor details <ArrowRight size={18} />
        </Link>
      </div>
    </main>
  );
}
