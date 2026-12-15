import Header from "./Header";
import { getMenuStructure } from "@/lib/db";

export default function HeaderWrapper() {
  const { primaryMenu, phone } = getMenuStructure();
  const services = primaryMenu.find(item => item.label === "Services")?.children ?? [];
  const areas = primaryMenu.find(item => item.label === "Service Areas")?.children ?? [];

  return <Header phone={phone} areas={areas} services={services} />;
}
