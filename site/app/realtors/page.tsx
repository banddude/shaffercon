import { COMPANY_SHARE_IMAGE } from "@/app/config";
import type { Metadata } from "next";
import ServiceHero from "@/app/components/ServiceHero";
import CTA from "@/app/components/CTA";
import { Section, Container, SectionHeading, Paragraph } from "@/app/components/UI";
import { AppleCard, AppleGrid } from "@/app/components/UI/AppleStyle";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { Zap, Droplets, Home, Layers, PaintBucket, DoorOpen, CloudRain } from "lucide-react";

// Generate metadata
export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = "https://shaffercon.com";
  const url = `${baseUrl}/realtors/`;
  const title = "Repair Estimates for LA Realtors";
  const description =
    "Licensed LA electricians for escrow repair estimates. Honest numbers, fast turnaround for realtors and clients. Free quote: (323) 642-8509.";

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Shaffer Construction",
      locale: "en_US",
      type: "website",
      images: [COMPANY_SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [COMPANY_SHARE_IMAGE],
    },
  };
}

const coveredItems = [
  {
    title: "Electrical",
    description: "Full electrical inspections and repair cost assessments handled directly by our licensed electricians.",
    icon: <Zap className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
  },
  {
    title: "Plumbing",
    description: "Plumbing condition review and repair cost estimates coordinated with trusted subs.",
    icon: <Droplets className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
  },
  {
    title: "Roofing",
    description: "Roof condition assessment with honest repair or replacement cost estimates.",
    icon: <CloudRain className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
  },
  {
    title: "Framing & Structural",
    description: "Structural evaluation to identify issues and provide accurate remediation costs.",
    icon: <Home className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
  },
  {
    title: "Stucco & Exterior",
    description: "Exterior condition review covering stucco, siding, and surface damage estimates.",
    icon: <Layers className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
  },
  {
    title: "Interior Paint",
    description: "Interior paint scope and cost estimate so there are no surprises after close.",
    icon: <PaintBucket className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
  },
  {
    title: "Doors & Windows",
    description: "Assessment of door and window conditions with repair or replacement pricing.",
    icon: <DoorOpen className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
  },
];

// Page component
export default function RealtorsPage() {
  return (
    <main className="sc-light sc-legacy w-full">
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "For Realtors" },
        ]}
      />

      {/* Hero Section */}
      <ServiceHero heading="Repair estimates for real estate agents" intro="Share your inspection report, escrow deadline and property address so we can scope repairs for your buyer or seller." />

      {/* Who We Help Section */}
      <Section padding="lg">
        <Container maxWidth="lg">
          <SectionHeading className="mb-8">Who We Help</SectionHeading>
          <div className="max-w-4xl space-y-6">
            <Paragraph className="text-lg">
              Whether you&apos;re representing a buyer who wants a realistic repair credit or a seller getting hit with an inflated ask, we can help you get to an honest number before the deal falls apart.
            </Paragraph>
            <Paragraph className="text-lg">
              We&apos;re licensed electricians and general contractors (CSLB #994593 — Class A, B &amp; C-10) based at 325 N. Larchmont Blvd. #202 in Los Angeles, serving Silver Lake, East LA, Beverly Hills, Pasadena, the Westside and Greater LA. We do repair estimates during escrow: a straightforward walkthrough of the property, written up clearly so you and your clients know what things actually cost to fix. No padding, no upselling.
            </Paragraph>
            <Paragraph className="text-lg">
              Need an urgent escrow quote on a Zinsco, Federal Pacific or Pushmatic panel? <a href="tel:+13236428509" className="underline">Call (323) 642-8509</a> or <a href="sms:+13236428509" className="underline">text us a photo of the closed panel</a> for a 24–48 hour written estimate.
            </Paragraph>
            <Paragraph className="text-lg">
              We handle electrical directly and coordinate with trusted subs for everything else. Fast turnaround so you&apos;re not holding up your close.
            </Paragraph>
          </div>
        </Container>
      </Section>

      {/* What's Covered Section */}
      <section className="py-10 sm:py-14 lg:py-16 px-6 sm:px-8 lg:px-12" style={{ background: "var(--section-gray)" }}>
        <Container maxWidth="xl">
          <SectionHeading className="text-center mb-12">What&apos;s Covered</SectionHeading>
          <AppleGrid columns={3} gap="lg">
            {coveredItems.map((item, idx) => (
              <AppleCard
                key={idx}
                title={item.title}
                description={item.description}
                icon={item.icon}
              />
            ))}
          </AppleGrid>
        </Container>
      </section>

      {/* CTA Section */}
      <CTA
        heading="Get an Estimate"
        text="Call or text (323) 642-8509, or reach out through the contact form."
        buttonText="Contact Us"
        buttonHref="/contact-us/"
      />
    </main>
  );
}
