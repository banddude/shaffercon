import Link from "next/link";
import { Phone, ArrowRight } from "lucide-react";
import { getSiteConfig } from "@/lib/db";
import { ASSET_PATH, telHref } from "@/app/config";
import styles from "./ServiceHero.module.css";

const photos = {
  crew: "pour-960",
  charging: "canopy-960",
  commercial: "cabinets-960",
  home: "panel-960",
  charger: "wall-960",
  wiring: "raceway-960",
  trench: "trench-960",
} as const;

interface Props {
  heading: string;
  intro?: string;
  quoteHref?: string;
  photo?: keyof typeof photos;
}

export default function ServiceHero({ heading, intro, photo = "crew", quoteHref = "/contact-us/" }: Props) {
  const { phone } = getSiteConfig().contact;
  return (
    <section className={`sc-dark ${styles.hero}`}>
      <img src={ASSET_PATH(`/images/field/${photos[photo]}.webp`)} alt="" fetchPriority="high" />
      <div className={`sc-shell ${styles.inner}`}>
        <p className="sc-eyebrow">Shaffer Construction · CSLB #994593</p>
        <h1 className="sc-display">{heading}</h1>
        {intro && <p className="sc-intro">{intro}</p>}
        <div className="sc-actions">
          <Link href={quoteHref} prefetch={false} className="sc-button">Get a quote <ArrowRight size={18} /></Link>
          <a href={telHref(phone)} className="sc-button sc-button--outline"><Phone size={18} /> {phone}</a>
        </div>
      </div>
    </section>
  );
}
