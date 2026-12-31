import Link from "next/link";
import { Phone, ArrowRight } from "lucide-react";
import { getSiteConfig } from "@/lib/db";
import { ASSET_PATH, telHref } from "@/app/config";
import styles from "./ServiceHero.module.css";

const photos = {
  crew: ["pour-960", "Shaffer Construction electrical crew installing underground utility conduit in Los Angeles"],
  charging: ["canopy-960", "Commercial EV fast charging canopy and stations installed by Shaffer Construction"],
  commercial: ["cabinets-960", "Commercial electrical distribution cabinets and power equipment installation"],
  home: ["panel-960", "Residential electrical panel and meter main installation in Los Angeles"],
  charger: ["wall-960", "Wall-mounted residential Level 2 EV charger installation in Los Angeles"],
  wiring: ["raceway-960", "Electrical panel conduit and raceway installation by Shaffer Construction"],
  trench: ["trench-960", "Underground electrical trenching and conduit installation for EV charging"],
} as const;

interface Props {
  heading: string;
  intro?: string;
  quoteHref?: string;
  photo?: keyof typeof photos;
}

export default function ServiceHero({ heading, intro, photo = "crew", quoteHref = "/contact-us/" }: Props) {
  const { phone } = getSiteConfig().contact;
  const [image, alt] = photos[photo];
  return (
    <section className={`sc-dark ${styles.hero}`}>
      <img src={ASSET_PATH(`/images/field/${image}.webp`)} alt={alt} fetchPriority="high" />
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
