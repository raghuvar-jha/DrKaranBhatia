import type { MetadataRoute } from "next";
import { getServices } from "@/lib/queries";
import { SITE_URL } from "@/lib/seo";

// Leaves out the legal pages, which aren't indexed until they're approved.
const pages = [
  "",
  "/about",
  "/services",
  "/clinics",
  "/book-appointment",
  "/patient-stories",
  "/awards",
  "/gallery",
  "/videos",
  "/faqs",
  "/contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices();
  return [...pages, ...services.map(({ slug }) => `/services/${slug}`)].map(
    (path) => ({ url: `${SITE_URL}${path}` }),
  );
}
