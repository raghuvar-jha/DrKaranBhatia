import { CONTACT, PORTRAIT, SITE } from "./constants";
import { telHref } from "./utils";
import type { AwardData, ClinicData, ServiceData } from "./validators";

/** Where the site lives, without a trailing slash. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  // Set by Vercel: the production domain, also on previews.
  (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
    `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000"
).replace(/\/+$/, "");

const PHYSICIAN_ID = `${SITE_URL}/#physician`;
const clinicId = (slug: string) => `${SITE_URL}/#clinic-${slug}`;

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Structured data for the clinics page. */
export function clinicsJsonLd(clinics: ClinicData[]) {
  return {
    "@context": "https://schema.org",
    "@graph": clinics.map((clinic) => medicalClinic(clinic)),
  };
}

type HomeData = {
  clinics: ClinicData[];
  services: Pick<ServiceData, "title">[];
  awards: Pick<AwardData, "title">[];
};

/** Structured data for the home and about pages: the doctor and every clinic. */
export function homeJsonLd({ clinics, services, awards }: HomeData) {
  const main = clinics.find(({ isPrimary }) => isPrimary) ?? clinics[0];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Physician",
        "@id": PHYSICIAN_ID,
        name: SITE.name,
        description: SITE.blurb,
        url: SITE_URL,
        image: `${SITE_URL}${PORTRAIT.src}`,
        telephone: e164(CONTACT.phone),
        email: CONTACT.email,
        medicalSpecialty: "Ophthalmology",
        ...(main && { address: postalAddress(main) }),
        location: clinics.map(({ slug }) => ({ "@id": clinicId(slug) })),
        knowsAbout: services.map(({ title }) => title),
        award: awards.map(({ title }) => title),
      },
      ...clinics.map((clinic) => medicalClinic(clinic)),
    ],
  };
}

export type Crumb = { label: string; href: string };

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ label, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: `${SITE_URL}${href}`,
    })),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export function serviceJsonLd({
  title,
  slug,
  shortDescription,
}: Pick<ServiceData, "title" | "slug" | "shortDescription">) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: title,
    description: shortDescription,
    url: `${SITE_URL}/services/${slug}`,
    specialty: "Ophthalmology",
    about: { "@type": "MedicalEntity", name: title },
    mainEntityOfPage: `${SITE_URL}/services/${slug}`,
  };
}

function medicalClinic(clinic: ClinicData) {
  const hours = openingHours(clinic.schedule);
  return {
    "@type": "MedicalClinic",
    "@id": clinicId(clinic.slug),
    name: clinic.name,
    url: `${SITE_URL}/clinics#${clinic.slug}`,
    telephone: e164(clinic.phones[0]!),
    medicalSpecialty: "Ophthalmology",
    address: postalAddress(clinic),
    ...(clinic.mapUrl && { hasMap: clinic.mapUrl }),
    // Clinics that are visited monthly have no fixed hours.
    ...(hours.length > 0 && { openingHoursSpecification: hours }),
  };
}

function postalAddress({ address, city }: ClinicData) {
  const postalCode = /\b\d{6}\b/.exec(address)?.[0];
  return {
    "@type": "PostalAddress",
    streetAddress: address,
    addressLocality: city,
    addressRegion: "Uttar Pradesh",
    ...(postalCode && { postalCode }),
    addressCountry: "IN",
  };
}

/** One entry per distinct session, listing the days it's on. */
export function openingHours(schedule: ClinicData["schedule"]) {
  const sessions = new Map<string, string[]>();
  for (const { day, sessions: times } of schedule) {
    for (const { start, end } of times) {
      const key = `${start}-${end}`;
      sessions.set(key, [...(sessions.get(key) ?? []), WEEKDAYS[day]!]);
    }
  }
  return [...sessions].map(([key, dayOfWeek]) => {
    const [opens, closes] = key.split("-");
    return {
      "@type": "OpeningHoursSpecification",
      dayOfWeek,
      opens,
      closes,
    };
  });
}

/** "94560 40399" → "+919456040399" */
function e164(phone: string) {
  return telHref(phone).replace("tel:", "");
}
