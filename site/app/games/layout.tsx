const preview = "/games/covers/night-shift.webp?v=2";
import type { Metadata } from "next";

const title = "Free Electrician Games | Shaffer Arcade";
const description = "Play six free electrician games, including the 3D rooftop adventure Night Shift LA. Use a phone or keyboard. No account or download needed.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/games/" },
  openGraph: { title, description, url: "/games/", images: [preview] },
  twitter: { card: "summary", title, description, images: [preview] },
};

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
