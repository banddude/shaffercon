import { COMPANY_SHARE_IMAGE } from "@/app/config";
import type { Metadata } from "next";

const title = "Games | Shaffer Construction";
const description = "Play the free browser games in Shaffer Construction’s arcade.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/games/" },
  openGraph: { title, description, url: "/games/", images: [COMPANY_SHARE_IMAGE] },
  twitter: { card: "summary", title, description, images: [COMPANY_SHARE_IMAGE] },
};

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
