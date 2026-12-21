"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Footer.module.css";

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
