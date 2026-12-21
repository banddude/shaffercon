"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { quoteForPath } from "@/app/lib/quote";
import styles from "./Footer.module.css";

export function FooterQuote() {
  const pathname = usePathname();
  return <Link prefetch={false} className={styles.quote} href={quoteForPath(pathname)}>
    Get a quote <ArrowUpRight size={17} aria-hidden="true" />
  </Link>;
}

// Native disclosures remain usable before hydration and if scripts are blocked.
// Expand the two directory columns only when the desktop layout has space.
export function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const screen = window.matchMedia("(min-width: 901px)");
    const sync = () => {
      const node = ref.current;
      if (node && !node.contains(document.activeElement)) node.open = screen.matches;
    };
    sync();
    screen.addEventListener("change", sync);
    return () => screen.removeEventListener("change", sync);
  }, []);
  return <details ref={ref} className={styles.group}>
    <summary>{title}<ChevronDown size={18} aria-hidden="true" /></summary>
    {children}
  </details>;
}
