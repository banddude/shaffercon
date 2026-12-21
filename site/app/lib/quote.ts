import { STUDY_QUOTE } from "../config";
import { serviceCategoryForPath } from "./analytics";

const scopeByPath: Record<string,string> = {
  "/precon/electrical-estimating/": "estimating",
  "/precon/electrical-takeoffs/": "takeoff",
  "/precon/electrical-drafting/": "drafting",
  "/service-areas/altadena/": "altadena",
  "/service-areas/pacific-palisades/": "pacific-palisades",
};

export function quoteForPath(pathname:string) {
  const path = pathname.endsWith("/") ? pathname : pathname + "/";
  const category = serviceCategoryForPath(path);
  if (category === "electrical_load_studies") return STUDY_QUOTE;
  if (category === "general_electrical") return "/contact-us/";
  const scope = scopeByPath[path];
  return "/contact-us/?service=" + category + (scope ? "&scope=" + scope : "");
}
