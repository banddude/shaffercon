import type { Metadata } from "next";
import Link from "next/link";
import {
  Section,
  Container,
  PageTitle,
  SectionHeading,
  Paragraph,
} from "@/app/components/UI";

const pageTitle = "PEL Control: Power Logger Privacy Policy";
const pageDescription =
  "Privacy policy for PEL Control: Power Logger by Shaffer Construction, Inc. Zero ads, zero third-party tracking, and all AEMC PEL 103 session data stays strictly local on your device.";
const canonicalUrl = "https://shaffercon.com/pel-control/privacy/";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  openGraph: {
    title: pageTitle,
    url: canonicalUrl,
    description: pageDescription,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: pageTitle,
    description: pageDescription,
  },
  alternates: {
    canonical: canonicalUrl,
  },
};

export default function PelControlPrivacyPage() {
  return (
    <main>
      <Section>
        <Container>
          <PageTitle>PEL Control: Power Logger Privacy Policy</PageTitle>
          <Paragraph>
            Last updated: December 31, 2026.{" "}
            <Link
              href="/pel-control/"
              className="underline"
              style={{ color: "var(--primary)" }}
            >
              Back to PEL Control: Power Logger overview
            </Link>
            .
          </Paragraph>
          <Paragraph>
            PEL Control: Power Logger is an iOS and iPadOS utility developed by
            Shaffer Construction, Inc. (CSLB #994593) for field connection,
            monitoring, and session download with AEMC PEL 103 power and energy
            loggers. This policy covers the PEL Control: Power Logger app only.
          </Paragraph>
        </Container>
      </Section>
      <Section>
        <Container>
          <SectionHeading className="mb-4">
            What we collect and tracking
          </SectionHeading>
          <Paragraph>
            Nothing. PEL Control: Power Logger has no user accounts, no
            sign-up, zero advertising SDKs, no third-party analytics, and zero
            third-party tracking (NSPrivacyTracking = false). We do not
            collect, transmit, share, or sell personal information or field
            measurement data.
          </Paragraph>

          <SectionHeading className="mt-8 mb-4">
            Strictly local on-device storage and exports
          </SectionHeading>
          <Paragraph>
            All AEMC PEL 103 live telemetry, downloaded .icp sessions, CSV
            exports, NEC 220.87 load-study reports, and app preferences remain
            strictly local on your device. No files or readings leave your
            device unless you explicitly export or share them yourself using
            the standard iOS Share Sheet or Files app.
          </Paragraph>

          <SectionHeading className="mt-8 mb-4">
            Local network and Ethernet access
          </SectionHeading>
          <Paragraph>
            PEL Control: Power Logger uses iOS Local Network access (UDP port
            3041) and direct USB-C Ethernet connections solely to communicate
            directly with your power logger on the local network. Logger
            traffic is never routed to Shaffer Construction servers or
            third-party cloud services.
          </Paragraph>

          <SectionHeading className="mt-8 mb-4">
            Independent third-party companion app
          </SectionHeading>
          <Paragraph>
            PEL Control: Power Logger is an independent third-party companion
            app by Shaffer Construction, Inc. It is not affiliated with,
            sponsored by, or endorsed by AEMC Instruments or Chauvin Arnoux.
          </Paragraph>

          <SectionHeading className="mt-8 mb-4">
            Children&apos;s privacy
          </SectionHeading>
          <Paragraph>
            PEL Control: Power Logger does not knowingly collect personal
            information from anyone, including children under 13.
          </Paragraph>

          <SectionHeading className="mt-8 mb-4">
            Changes to this policy
          </SectionHeading>
          <Paragraph>
            If we update this privacy policy, we will post the revised version
            at this URL and update the date above.
          </Paragraph>

          <SectionHeading className="mt-8 mb-4">Contact</SectionHeading>
          <Paragraph>
            Questions about this policy or PEL Control: Power Logger can be
            directed to Shaffer Construction, Inc. (CSLB #994593), 325 N.
            Larchmont Blvd. #202, Los Angeles, CA 90004, by email at{" "}
            <a
              href="mailto:hello@shaffercon.com"
              className="underline"
              style={{ color: "var(--primary)" }}
            >
              hello@shaffercon.com
            </a>{" "}
            or by phone at{" "}
            <a
              href="tel:+13236428509"
              className="underline"
              style={{ color: "var(--primary)" }}
            >
              (323) 642-8509
            </a>
            .
          </Paragraph>
        </Container>
      </Section>
    </main>
  );
}
