import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Compass,
  FileSpreadsheet,
  HardDriveDownload,
  Network,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import {
  ASSET_PATH,
  ENGINEER_URL,
  STUDY_QUOTE,
  STUDY_URL,
  withBasePath,
} from "@/app/config";
import styles from "./PelControl.module.css";

const pageTitle = "PEL Control: Power Logger for AEMC PEL 103 | iOS & iPadOS App";
const pageDescription =
  "Free native SwiftUI iOS & iPadOS companion app for AEMC PEL 103 power loggers built by Shaffer Construction (CSLB #994593). Live 1 Hz telemetry, phasor diagrams, H1–H50 harmonics, .icp downloads & NEC 220.87 load study exports.";
const canonicalUrl = "https://shaffercon.com/pel-control/";

const ogImages = [
  {
    url: ASSET_PATH("/images/services/load-monitoring-engineers.jpg"),
    width: 1200,
    height: 630,
    alt: "PEL Control: Power Logger iOS & iPadOS companion app for AEMC PEL 103 by Shaffer Construction.",
  },
];

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: canonicalUrl,
    siteName: "Shaffer Construction",
    type: "website",
    locale: "en_US",
    images: ogImages,
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: ogImages,
  },
};

const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "PEL Control: Power Logger",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "iOS, iPadOS",
  url: canonicalUrl,
  description: pageDescription,
  screenshot: [
    "https://shaffercon.com/images/pel-control/01_live_dashboard.webp",
    "https://shaffercon.com/images/pel-control/02_phasor_diagram.webp",
    "https://shaffercon.com/images/pel-control/03_recordings.webp",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  author: { "@id": "https://shaffercon.com/#organization" },
  publisher: { "@id": "https://shaffercon.com/#organization" },
  softwareHelp: "https://shaffercon.com/pel-control/privacy/",
};

const capabilities = [
  {
    Icon: Network,
    title: "Direct USB-C Ethernet & LAN Wi-Fi",
    text: (
      <>
        Connect directly to an AEMC PEL 103 over a USB-C Ethernet adapter (
        <code>169.254.0.100:3041</code>) or local LAN Wi-Fi (UDP port 3041)
        with zero cloud relay, accounts or internet dependency inside electrical
        rooms.
      </>
    ),
  },
  {
    Icon: Activity,
    title: "1 Hz live 3-phase telemetry",
    text: "Monitor real-time L1/L2/L3 line-to-neutral and line-to-line voltage, current (A), active kW, apparent kVA, reactive kvar, power factor, DPF, frequency (Hz), voltage unbalance and V THD at 1 Hz.",
  },
  {
    Icon: Compass,
    title: "Canvas phasor diagram & H1–H50 harmonics",
    text: "Verify CT orientation, phase rotation (CW/CCW) and voltage-to-current vector angles on an interactive SwiftUI Canvas phasor diagram, plus inspect H1–H50 harmonic spectrums before closing the switchboard.",
  },
  {
    Icon: HardDriveDownload,
    title: "SD card downloads & native .icp codec",
    text: "Start or schedule recordings, inspect free SD card capacity, pull recorded sessions directly over Ethernet or Wi-Fi, and open or decode native .icp session files right on your iPhone or iPad.",
  },
  {
    Icon: FileSpreadsheet,
    title: "NEC 220.87 (125%) PDF & Excel export",
    text: "Apply the NEC 220.87 125% peak demand factor on-device and export clean PDF summaries, Excel workbooks and timestamped CSVs via the standard iOS Share Sheet or Files app.",
  },
  {
    Icon: SlidersHorizontal,
    title: "Built-in Demo Mode & zero tracking",
    text: "Explore live 3-phase telemetry, phasor vectors and sample recordings in Demo Mode without connecting a logger. Zero ads, zero analytics, NSPrivacyTracking = false, 100% local storage.",
  },
];

const screenshots = [
  {
    src: "/images/pel-control/01_live_dashboard.webp",
    alt: "PEL Control Live Dashboard displaying 1 Hz three-phase voltage, current, kW, kVA, kvar, power factor and per-phase L1/L2/L3 telemetry.",
    title: "1 Hz live telemetry dashboard",
    caption:
      "Check total active kW, apparent kVA, reactive kvar, power factor, frequency, voltage unbalance, live waveform trend and per-phase L1/L2/L3 readings at a glance in the electrical room.",
  },
  {
    src: "/images/pel-control/02_phasor_diagram.webp",
    alt: "PEL Control interactive three-phase Canvas phasor diagram showing V1/I1, V2/I2 and V3/I3 vectors and phase-to-phase voltage angles.",
    title: "3-phase phasor diagram & H1–H50 harmonics",
    caption:
      "Confirm CT polarity, phase sequence and voltage-to-current angles on Day 1 so a 30-day NEC 220.87 recording never fails plan check over a reversed sensor.",
  },
  {
    src: "/images/pel-control/03_recordings.webp",
    alt: "PEL Control Recordings screen showing PEL 103 SD card storage, session pull control, recording schedule and imported .icp library.",
    title: "SD card session pull & .icp library",
    caption:
      "Start or schedule recordings, monitor SD card capacity, pull completed sessions over USB-C Ethernet or Wi-Fi, and manage imported .icp files for NEC 220.87 PDF and Excel exports.",
  },
];

export default function PelControlPage() {
  return (
    <main className="sc-light">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "Electrical load studies", href: STUDY_URL },
          { label: "PEL Control: Power Logger" },
        ]}
      />

      <section className={`sc-dark sc-section ${styles.hero}`}>
        <div className={`sc-shell ${styles.split}`}>
          <div>
            <p className="sc-eyebrow">
              In-House Field Software · CSLB #994593 (A, B &amp; C-10)
            </p>
            <div className={styles.statusRow}>
              <span className={styles.statusBadge}>
                <span className={styles.statusDot} aria-hidden="true" />
                Submitted to the Apple App Store; release pending — Free on iOS &amp; iPadOS
              </span>
            </div>
            <h1 className="sc-display">PEL Control: Power Logger</h1>
            <p className="sc-intro">
              A free native Swift and SwiftUI iOS &amp; iPadOS companion app
              engineered in-house by Shaffer Construction, Inc. for the AEMC PEL
              103 Power &amp; Energy Logger — built directly from our California
              30-day NEC 220.87 load study fieldwork.
            </p>
            <div className="sc-actions">
              <Link prefetch={false} href={STUDY_QUOTE} className="sc-button">
                Book a 30-day load study <ArrowRight size={17} />
              </Link>
              <a
                href="tel:+13236428509"
                className="sc-button sc-button--outline"
              >
                <Phone size={17} /> (323) 642-8509
              </a>
              <Link
                prefetch={false}
                href="/pel-control/privacy/"
                className="sc-link"
              >
                <ShieldCheck size={17} /> Privacy policy (zero tracking)
              </Link>
            </div>
            <aside
              className={styles.disclaimer}
              aria-label="Third-party companion app disclaimer"
            >
              <strong>Independent third-party companion app:</strong> PEL
              Control: Power Logger is developed independently by Shaffer
              Construction, Inc. It is not affiliated with, sponsored by, or
              endorsed by AEMC Instruments or Chauvin Arnoux.
            </aside>
          </div>
          <div className={styles.heroPhone}>
            <div className={styles.phoneFrame}>
              <img
                src={withBasePath("/images/pel-control/01_live_dashboard.webp")}
                alt="PEL Control: Power Logger live 1 Hz three-phase telemetry screen on iOS"
                width={700}
                height={1521}
              />
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="PEL Control resources" className={styles.jump}>
        <div className="sc-shell">
          <Link prefetch={false} href="#features">
            Core features
          </Link>
          <Link prefetch={false} href="#screenshots">
            iOS screenshots
          </Link>
          <Link prefetch={false} href="#nec-workflow">
            NEC 220.87 workflow
          </Link>
          <Link prefetch={false} href="/tools/nec-220-87-checker/">
            NEC 220.87 checker <ArrowUpRight size={16} />
          </Link>
          <Link prefetch={false} href={STUDY_URL}>
            30-day load studies <ArrowUpRight size={16} />
          </Link>
          <Link prefetch={false} href="/pel-control/privacy/">
            Privacy policy <ArrowUpRight size={16} />
          </Link>
        </div>
      </nav>

      <section className="sc-section sc-shell" id="features">
        <p className="sc-eyebrow">Native Swift &amp; SwiftUI Architecture</p>
        <h2 className="sc-heading">
          Built for field electricians and MEP load studies
        </h2>
        <p className="sc-intro">
          Leave the Windows laptop in the truck. Verify wiring, pull 30-day SD
          card sessions and generate NEC 220.87 load-study deliverables right
          from an iPhone or iPad.
        </p>
        <div className={styles.featuresGrid}>
          {capabilities.map(({ Icon, title, text }) => (
            <article key={title}>
              <Icon size={30} strokeWidth={1.75} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`sc-section ${styles.pale}`} id="screenshots">
        <div className="sc-shell">
          <p className="sc-eyebrow">Release Interface Preview</p>
          <h2 className="sc-heading">Inside PEL Control on iOS &amp; iPadOS</h2>
          <p className="sc-intro">
            Clean light-mode readability in bright electrical rooms, instant
            vector checks and native iOS file handling with built-in Demo Mode.
          </p>
          <div className={styles.shotsGrid}>
            {screenshots.map((shot) => (
              <figure key={shot.src} className={styles.shotCard}>
                <div className={styles.shotFrame}>
                  <img
                    src={withBasePath(shot.src)}
                    alt={shot.alt}
                    width={700}
                    height={1521}
                    loading="lazy"
                  />
                </div>
                <figcaption>
                  <h3>{shot.title}</h3>
                  <p>{shot.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="sc-section sc-shell" id="nec-workflow">
        <div className={styles.workflowSplit}>
          <div>
            <p className="sc-eyebrow">From Logger to Plan Check</p>
            <h2 className="sc-heading">
              Engineered for California NEC 220.87 studies
            </h2>
            <p className="sc-intro">
              Every wasted 30-day load study starts with an unchecked CT clamp
              or a missed SD card pull. We built PEL Control to verify phase
              angles on Day 1, pull gap-checked recordings on Day 30 and turn
              raw logger data into clean NEC 220.87 (125% peak demand factor)
              PDF and Excel reports for LADBS, LADWP, SCE, SDG&amp;E and PG&amp;E
              submittals.
            </p>
            <div className={styles.linksList}>
              <Link prefetch={false} href={STUDY_URL}>
                California 30-day NEC 220.87 electrical load studies{" "}
                <ArrowUpRight size={17} />
              </Link>
              <Link prefetch={false} href="/tools/nec-220-87-checker/">
                Free NEC 220.87 eligibility &amp; headroom checker{" "}
                <ArrowUpRight size={17} />
              </Link>
              <Link prefetch={false} href={ENGINEER_URL}>
                Scope sheet, sample PDF &amp; 15-minute CSV for engineers{" "}
                <ArrowUpRight size={17} />
              </Link>
              <Link prefetch={false} href="/tools/interval-data-analyzer/">
                Browser-based 15-minute &amp; 5-minute PEL CSV analyzer{" "}
                <ArrowUpRight size={17} />
              </Link>
              <Link prefetch={false} href="/pel-control/privacy/">
                PEL Control Privacy Policy (zero tracking, local-only data){" "}
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>

          <div className={styles.specCard}>
            <h3>Technical summary</h3>
            <dl className={styles.specList}>
              <div>
                <dt>Target hardware</dt>
                <dd>AEMC PEL 103 Power &amp; Energy Logger (3-phase &amp; 1-phase)</dd>
              </div>
              <div>
                <dt>Platforms</dt>
                <dd>Native Swift / SwiftUI for iPhone (iOS) &amp; iPad (iPadOS)</dd>
              </div>
              <div>
                <dt>Connection</dt>
                <dd>
                  Direct USB-C Ethernet (169.254.0.100:3041) &amp; LAN Wi-Fi
                  (UDP 3041)
                </dd>
              </div>
              <div>
                <dt>Live analysis</dt>
                <dd>
                  1 Hz telemetry, Canvas phasor diagram &amp; H1–H50 harmonic
                  spectrum
                </dd>
              </div>
              <div>
                <dt>Sessions &amp; export</dt>
                <dd>
                  SD card downloads, native .icp codec, NEC 220.87 (125%) PDF,
                  Excel &amp; CSV export
                </dd>
              </div>
              <div>
                <dt>Offline testing</dt>
                <dd>Built-in Demo Mode with simulated 3-phase data &amp; recordings</dd>
              </div>
              <div>
                <dt>Privacy &amp; pricing</dt>
                <dd>
                  Free · Zero ads · Zero third-party tracking · Strictly local
                  on-device files
                </dd>
              </div>
              <div>
                <dt>Release status</dt>
                <dd>Submitted to the Apple App Store; release pending</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="sc-dark sc-section">
        <div className="sc-shell">
          <div className={styles.ctaCard}>
            <p className="sc-eyebrow">
              Need a Permitted California 30-Day Load Study?
            </p>
            <h2 className="sc-heading">
              Hire the C-10 contractor who built the tool
            </h2>
            <p className="sc-intro">
              Don&apos;t own a calibrated power logger or need a licensed
              California C-10 electrical contractor to access live 208V/480V
              switchgear across Los Angeles, Orange County, Inland Empire, San
              Diego or Central California? Call us directly for fixed-price
              30-day NEC 220.87 field metering.
            </p>
            <div className="sc-actions">
              <a href="tel:+13236428509" className="sc-button">
                <Phone size={17} /> Call (323) 642-8509
              </a>
              <Link
                prefetch={false}
                href={STUDY_QUOTE}
                className="sc-button sc-button--outline"
              >
                Request a 30-day load study quote <ArrowRight size={17} />
              </Link>
              <a href="mailto:hello@shaffercon.com" className="sc-link">
                hello@shaffercon.com
              </a>
            </div>
            <p className={styles.ctaMeta}>
              Shaffer Construction, Inc. · California CSLB #994593 (Class A, B
              &amp; C-10) · DIR #1000065014 · 325 N. Larchmont Blvd. #202, Los
              Angeles, CA 90004
            </p>
            <p className={styles.legalNote}>
              PEL Control: Power Logger is an independent third-party companion
              application created by Shaffer Construction, Inc. It is not
              affiliated with, sponsored by, or endorsed by AEMC Instruments or
              Chauvin Arnoux. AEMC and PEL 103 are trademarks of their
              respective owners.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
