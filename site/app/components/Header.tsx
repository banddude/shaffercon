"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { ASSET_PATH, ENGINEER_URL, PRECON_URL, STUDY_URL, telHref } from "@/app/config";
import QuoteLink from "./QuoteLink";
import type { MenuItem } from "@/lib/db";
import styles from "./Header.module.css";

interface HeaderProps {
  phone: string;
  services: MenuItem[];
  areas: MenuItem[];
}

// Must match the phone menu breakpoint in Header.module.css.
const PHONE_MENU_QUERY = "(max-width: 1120px)";

const companyLinks = [
  { label: "About Shaffer", href: "/about-us/" },
  { label: "Industry insights", href: "/industry-insights/" },
  { label: "For realtors", href: "/realtors/" },
  { label: "Electrician arcade", href: "/games/" },
  { label: "Contact us", href: "/contact-us/" },
];

export default function Header({ phone, services, areas }: HeaderProps) {
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const pathname = usePathname();

  function closeMenus(except?: HTMLDetailsElement) {
    header.current?.querySelectorAll("details[open]").forEach(menu => {
      if (menu !== except) menu.removeAttribute("open");
    });
    if (!except) setMobileOpen(false);
  }

  useEffect(() => {
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) closeMenus();
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const dropdown = header.current?.querySelector<HTMLDetailsElement>("details[open]");
      if (dropdown) {
        dropdown.open = false;
        dropdown.querySelector("summary")?.focus();
      } else if (mobileOpen) {
        closeMenus();
        toggle.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [mobileOpen]);

  useEffect(() => { closeMenus(); }, [pathname]);

  useEffect(() => {
    setReady(true);
    // A tablet can rotate between the stacked menu and desktop dropdowns.
    const layout = window.matchMedia(PHONE_MENU_QUERY);
    const reset = () => closeMenus();
    layout.addEventListener("change", reset);
    return () => layout.removeEventListener("change", reset);
  }, []);

  useEffect(() => {
    if (mobileOpen) header.current?.querySelector<HTMLAnchorElement>("nav a")?.focus({ preventScroll: true });
  }, [mobileOpen]);

  const serviceLinks = [
    { label: "Commercial electrical", href: "/commercial-service/" },
    { label: "Panel upgrades", href: "/electrical-services/panel-upgrades/" },
    { label: "House rewiring", href: "/house-rewiring/" },
    { label: "Estimating, takeoffs & CAD", href: PRECON_URL },
    ...services.filter(item => !item.href.includes("electrical-load-studies")),
  ];

  // In the phone menu the sections stack like an accordion. Closing one section while
  // another is tapped moves the tapped one up before the tap lands, so the tap misses.
  // Only the desktop pop-up menus close each other.
  const isPhoneMenu = () => window.matchMedia(PHONE_MENU_QUERY).matches;

  function dropdown(label: string, items: MenuItem[], wide = false) {
    return (
      <details className={styles.dropdown}
        onToggle={e => { if (e.currentTarget.open && !isPhoneMenu()) closeMenus(e.currentTarget); }}
        onBlur={e => {
          if (isPhoneMenu()) return;
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
        }}
      >
        <summary>{label} <ChevronDown size={15} aria-hidden="true" /></summary>
        <div className={wide ? styles.areaLinks : styles.links}>
          {items.map(item => item.href === "/contact-us/" ? (
            <QuoteLink key={item.href}>{item.label}</QuoteLink>
          ) : (
            <Link key={item.href} href={item.href} prefetch={false}>{item.label}</Link>
          ))}
        </div>
      </details>
    );
  }

  return (
    <header ref={header} className={`sc-light ${styles.header}`}
      onClick={e => { if ((e.target as Element).closest("a")) closeMenus(); }}>
      <div className={`sc-shell ${styles.inner}`}>
        <Link href="/" prefetch={false} aria-label="Shaffer Construction home" className={styles.logo}>
          <img src={ASSET_PATH("/images/shaffer-logo-header.webp")} width={600} height={200}
            alt="Shaffer Construction" decoding="async" />
        </Link>
        <nav aria-label="Main" id="main-nav" className={styles.nav} data-open={mobileOpen}>
          <Link href={STUDY_URL} prefetch={false}
            aria-current={pathname === "/electrical-load-studies/" ? "page" : undefined}>Load Studies</Link>
          {dropdown("Services", serviceLinks)}
          <Link href={ENGINEER_URL} prefetch={false}
            aria-current={pathname.includes("/for-engineers") ? "page" : undefined}>For Engineers</Link>
          <Link href="/tools/" prefetch={false}
            aria-current={pathname === "/tools/" ? "page" : undefined}>Free Tools</Link>
          {dropdown("Service Areas", [{ label: "All service areas", href: "/service-areas/" }, ...areas], true)}
          {dropdown("Company", companyLinks)}
          <QuoteLink className={`sc-button ${styles.mobileQuote}`}>Get a quote <ArrowUpRight size={18} /></QuoteLink>
        </nav>
        <div className={styles.actions}>
          <a className={styles.call} href={telHref(phone)} aria-label={`Call ${phone}`}>
            <Phone size={19} strokeWidth={2.2} aria-hidden="true" /> <span>{phone}</span>
          </a>
          <QuoteLink className={`sc-button ${styles.quote}`} label="Get a quote"><span>Get a quote</span><b>Quote</b> <ArrowUpRight size={18} /></QuoteLink>
          {ready ? (
            <button ref={toggle} type="button" aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className={styles.toggle} aria-expanded={mobileOpen} aria-controls="main-nav"
              onClick={() => { if (mobileOpen) closeMenus(); else setMobileOpen(true); }}>
              {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          ) : (
            <a href="#site-footer" className={styles.toggle} aria-label="Browse services and company links">
              <Menu aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
