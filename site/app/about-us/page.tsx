import Link from "next/link";
import type { Metadata } from "next";
import CTA from "@/app/components/CTA";
import ServiceHero from "@/app/components/ServiceHero";
import { Section, Container, SectionHeading, Paragraph } from "@/app/components/UI";
import { AppleCard, AppleGrid } from "@/app/components/UI/AppleStyle";
import { BreadcrumbSchema } from "@/app/components/schemas/BreadcrumbSchema";
import { Zap, Award, Users, Target } from "lucide-react";

// Generate metadata
export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = 'https://shaffercon.com';
  const url = `${baseUrl}/about-us/`;
  const title = "About Our LA Electrical Team";
  const description = "Meet Shaffer Construction, a licensed Los Angeles electrical and general contractor for load studies, EV charging, service upgrades and rebuilds. CSLB #994593.";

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
      siteName: 'Shaffer Construction',
      locale: 'en_US',
      type: 'website',
      images: [`${baseUrl}/og-image.jpg`],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${baseUrl}/og-image.jpg`],
    },
  };
}

// Page component
export default function AboutPage() {
  const coreValues = [
    {
      title: "EV Charging Expertise",
      description: "Leading the electric future with state-of-the-art charging solutions for residential and commercial needs.",
      icon: <Zap className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
    },
    {
      title: "Decades of Experience",
      description: "Rich history in electrical installations, ensuring every project meets the highest standards of safety and efficiency.",
      icon: <Award className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
    },
    {
      title: "Southern California Roots",
      description: "Deep understanding of the region's unique needs. We're not just your contractors, we're your neighbors.",
      icon: <Users className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
    },
    {
      title: "Commitment to Excellence",
      description: "Consistently updating our skills and technologies to provide the most advanced services available.",
      icon: <Target className="w-12 h-12" style={{ color: "var(--primary)" }} strokeWidth={2} />,
    },
  ];

  return (
    <main className="sc-light sc-legacy w-full">
      <BreadcrumbSchema
        items={[
          { label: "Home", href: "/" },
          { label: "About Us" }
        ]}
      />
      <ServiceHero heading="About Shaffer Construction" intro="Licensed electrical and general contractors based in Los Angeles. California license #994593 covers C-10 Electrical, A General Engineering and B General Building." />

      {/* Who We Are Section */}
      <Section padding="lg">
        <Container maxWidth="lg">
          <SectionHeading className="text-center mb-8">Who We Are</SectionHeading>
          <div className="max-w-4xl mx-auto space-y-6">
            <Paragraph className="text-center text-lg">
              Mike Shaffer leads Shaffer Construction, Inc. from our Los Angeles office. Our team works with owners, electrical engineers, general contractors and property managers on building upgrades, EV charging and electrical service.
            </Paragraph>
            <Paragraph className="text-center text-lg">
              When a project depends on available power, we can start with an <Link href="/electrical-load-studies/" prefetch={false} className="underline">electrical load study</Link>. We coordinate site access, record demand and share the findings with the people planning the installation.
            </Paragraph>
          </div>
        </Container>
      </Section>

      {/* Core Values Section */}
      <section className="py-10 sm:py-14 lg:py-16" style={{ background: "var(--section-gray)" }}>
        <Container maxWidth="xl">
          <SectionHeading className="text-center mb-12">What Sets Us Apart</SectionHeading>
          <AppleGrid columns={2} gap="lg">
            {coreValues.map((value, idx) => (
              <AppleCard
                key={idx}
                title={value.title}
                description={value.description}
                icon={value.icon}
              />
            ))}
          </AppleGrid>
        </Container>
      </section>

      {/* Closing Section */}
      <Section padding="lg">
        <Container maxWidth="lg">
          <div className="text-center max-w-3xl mx-auto">
            <Paragraph className="text-lg">
              Whether you're looking to transition to electric vehicle charging or seeking a trusted partner for your next electrical project, Shaffer Construction is here to guide you. Dive into a seamless experience, backed by expertise and a passion for excellence.
            </Paragraph>
          </div>
        </Container>
      </Section>

      {/* CTA Section */}
      <CTA />
    </main>
  );
}
