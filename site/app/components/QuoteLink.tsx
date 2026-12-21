"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { quoteForPath } from "@/app/lib/quote";

export default function QuoteLink({ children, className, label }: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const pathname = usePathname();
  return (
    <Link href={quoteForPath(pathname)} prefetch={false} className={className} aria-label={label}
      onNavigate={event => {
        // Navigating to the generic URL again would discard the scope and
        // reset the service to the landing page's category.
        const form = document.getElementById("quote-form");
        if (!form) return;
        event.preventDefault();
        form.focus({ preventScroll: true });
        form.scrollIntoView({ block: "start" });
      }}>
      {children}
    </Link>
  );
}
