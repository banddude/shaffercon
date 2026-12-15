"use client";

import { Clipboard, Mail } from "lucide-react";
import { useRef, useState } from "react";
import styles from "./Engineers.module.css";

const template = `Please quote an electrical load study at [site address] for [proposed change].

Monitor [service, feeder or panel IDs] for [duration] at [recording interval]. Normal operating hours are [days and shifts]. The site contact is [name and phone]. Access restrictions are [details].

Please include installation and removal, peak demand by monitoring point, a PDF summary and timestamped CSV readings. Note any data gaps and confirm equipment access, outage requirements and exclusions.

We need the results by [date]. Please confirm price, earliest start and expected report date.`;

export default function ScopeRequest({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  const request = useRef<HTMLParagraphElement>(null);

  async function copyScope() {
    try {
      await navigator.clipboard.writeText(template);
      setStatus("Scope copied. Replace the bracketed items with your project details.");
    } catch {
      if (request.current) {
        const range = document.createRange();
        range.selectNodeContents(request.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setStatus("Automatic copy is unavailable. Copy the text above or open an email draft.");
    }
  }

  return (
    <div className={styles.request}>
      <p className={styles.template} ref={request}>{template}</p>
      <div className="sc-actions">
        <button type="button" className="sc-button" onClick={copyScope}>
          <Clipboard size={17} /> Copy request
        </button>
        <a className="sc-link" href={`mailto:${email}?subject=Electrical%20load%20study%20quote&body=${encodeURIComponent(template)}`}>
          <Mail size={18} /> Open email draft
        </a>
      </div>
      <p className={styles.notice} role="status">{status}</p>
    </div>
  );
}
