import type { Metadata } from "next";

const preview = "/games/covers/day-shift.webp?v=2";
const title = "Free Electrician Games | Shaffer Arcade";
const description = "Play seven free browser games. Drive across Los Angeles in Day Shift LA or fix rooftop power outages in Night Shift LA. Use a phone or keyboard.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/games/" },
  openGraph: { title, description, url: "/games/", images: [preview] },
  twitter: { card: "summary_large_image", title, description, images: [preview] },
};

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
