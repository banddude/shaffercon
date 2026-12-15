import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { getSiteConfig } from "@/lib/db";
import { telHref } from "@/app/config";

interface CTAProps {
  heading?: string;
  text?: string;
  buttonText?: string;
  buttonHref?: string;
}

export default function CTA({
  heading = "Talk to Shaffer Construction",
  text = "Share the job location, scope and timing with our Los Angeles office.",
  buttonText = "Get a quote",
  buttonHref = "/contact-us/",
}: CTAProps) {
  const { phone } = getSiteConfig().contact;
  return (
    <section className="sc-light">
      <div className="sc-shell flex flex-wrap justify-between items-center gap-6 py-12 sm:py-16">
        <div>
          <h2 className="sc-heading" style={{ fontSize: "clamp(2rem, 3vw, 3rem)" }}>{heading}</h2>
          <p className="mt-3 max-w-xl" style={{ color: "var(--sc-muted)" }}>{text}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link prefetch={false} className="sc-button" href={buttonHref}>{buttonText} <ArrowRight size={18} /></Link>
          <a className="sc-link" href={telHref(phone)}><Phone size={17} /> {phone}</a>
        </div>
      </div>
    </section>
  );
}
