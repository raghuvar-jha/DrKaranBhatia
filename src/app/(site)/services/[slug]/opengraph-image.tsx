import { notFound } from "next/navigation";
import { SITE } from "@/lib/constants";
import { OG_SIZE, ogImage } from "@/lib/og-image";
import { getServiceBySlug, getServices } from "@/lib/queries";

export const alt = `Eye care with ${SITE.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const service = await getServiceBySlug((await params).slug);
  if (!service) notFound();
  return ogImage({
    title: service.title,
    text: service.shortDescription,
    picture: service.slug,
  });
}
