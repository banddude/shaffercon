import Link from "next/link";
import { ArrowRight, ContactRound, FileDown, Phone } from "lucide-react";
import { getSiteConfig } from "@/lib/db";
import { ENGINEER_URL, SCOPE_SHEET, STUDY_QUOTE, STUDY_VCARD, telHref, withBasePath } from "@/app/config";
import styles from "./Study.module.css";

export function StudyActions() {
  const { phone } = getSiteConfig().contact;
  return (
    <div className={`sc-actions ${styles.actions}`}>
      <Link className="sc-button" prefetch={false} href={STUDY_QUOTE}>
        Request a load study <ArrowRight size={18} />
      </Link>
      <a className="sc-button sc-button--outline" href={telHref(phone)}>
        <Phone size={18} /> {phone}
      </a>
    </div>
  );
}

export function StudyFiles() {
  return (
    <div className={styles.files}>
      <a href={withBasePath(SCOPE_SHEET)} download className="sc-link">
        <FileDown size={21} /> Download scope sheet <span>(PDF)</span>
      </a>
      <a href={withBasePath(STUDY_VCARD)} download className="sc-link">
        <ContactRound size={21} /> Save Shaffer to contacts <span>(vCard)</span>
      </a>
    </div>
  );
}

export function EngineerBand() {
  return (
    <section className={`sc-dark sc-section ${styles.engineers}`}>
      <div className={`sc-shell ${styles.split}`}>
        <div>
          <p className="sc-eyebrow">For engineers &amp; contractors</p>
          <h2 className="sc-heading">Need field data for your design?</h2>
          <p className="sc-intro">Send us your one-line diagram or the panel IDs you need monitored. We’ll confirm access, recording intervals, dates and file formats with your team before we quote.</p>
          <Link href={ENGINEER_URL} prefetch={false} className="sc-link">Plan a monitoring scope <ArrowRight size={18} /></Link>
        </div>
        <StudyFiles />
      </div>
    </section>
  );
}
