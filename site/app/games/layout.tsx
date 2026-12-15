import type { Metadata } from "next";

const title = "Games | Shaffer Construction";
const description = "Play the free browser games in Shaffer Construction’s arcade.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/games/" },
  openGraph: { title, description, url: "/games/", images: ["/og-image.jpg"] },
  twitter: { card: "summary", title, description, images: ["/og-image.jpg"] },
};

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
