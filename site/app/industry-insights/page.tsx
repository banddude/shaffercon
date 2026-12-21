import type { Metadata } from "next";
import { COMPANY_SHARE_IMAGE } from "@/app/config";
import Archive from "./Archive";

const title = "Industry Insights, Electrical & EV Charging in LA";
const description = "Los Angeles guides for electrical load studies, EV charging, service upgrades and permits from Shaffer Construction.";
const url = "https://shaffercon.com/industry-insights/";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, siteName: "Shaffer Construction",
    type: "website", locale: "en_US", images: [COMPANY_SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: [COMPANY_SHARE_IMAGE] },
};

export default function IndustryInsightsPage() {
  return <Archive page={1} />;
}
