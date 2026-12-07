/**
 * Site-wide navigation and contact details. Facts come from docs/CONTENT.md.
 * Schedules, descriptions and other page content live in the database.
 */

export const SITE = {
  name: "Dr. Karan Bhatia",
  title: "Senior Eye Surgeon",
  blurb:
    "Premium cataract, cornea, keratoconus and refractive eye care across Meerut, Lucknow and Gorakhpur.",
} as const;

export const PORTRAIT = {
  src: "/images/dr-karan-bhatia.webp",
  alt: "Dr. Karan Bhatia in a navy suit, smiling",
};

export const CONTACT = {
  shortAddress: "110 Arya Nagar, Sardhana Rd, Meerut Cantt",
  address: "110 Arya Nagar, Sardhana Rd, Kanker Khera, Meerut Cantt, UP 250001",
  phone: "+91 94560 40399",
  landline: "0121-2631335",
  whatsapp: "+91 94560 40399",
  email: "drkaranbhatia.eye@gmail.com",
} as const;

export type SocialPlatform = "instagram" | "facebook" | "youtube";

// TODO(content): add the profile URLs. Icons without a URL are not shown.
export const SOCIALS: Record<SocialPlatform, string> = {
  instagram: "",
  facebook: "",
  youtube: "",
};

export const CLINICS = [
  {
    slug: "manaktala",
    name: "Manaktala Eye & Maternity Home",
    shortName: "Manaktala Eye Home",
    city: "Meerut",
    phone: "+91 94560 40399",
  },
  {
    slug: "drishti",
    name: "Drishti Eye Foundation",
    shortName: "Drishti Eye Foundation",
    city: "Meerut",
    phone: "+91 94560 40499",
  },
  {
    slug: "swarn-jyoti",
    name: "Swarn Jyoti Eye Hospital",
    shortName: "Swarn Jyoti Eye Hospital",
    city: "Lucknow",
    phone: "+91 73111 23465",
  },
  {
    slug: "sri-sai",
    name: "Sri Sai Netralaya",
    shortName: "Sri Sai Netralaya",
    city: "Gorakhpur",
    phone: "+91 70812 31047",
  },
] as const;

export const CITIES = [...new Set(CLINICS.map((clinic) => clinic.city))];

export const BOOK_HREF = "/book-appointment";

export const clinicBookHref = (clinic: string) =>
  `${BOOK_HREF}?clinic=${clinic}`;

/** The booking page with a service already selected. */
export const bookHref = (service: string) => `${BOOK_HREF}?service=${service}`;

export type NavLinkItem = { label: string; href: string };
export type NavItem = NavLinkItem & { children?: NavLinkItem[] };

const FEATURED_SERVICES: NavLinkItem[] = [
  { label: "Cataract Surgery", href: "/services/cataract-surgery" },
  { label: "Cornea Clinic", href: "/services/cornea-clinic" },
  { label: "Keratoconus", href: "/services/keratoconus" },
  { label: "LASIK & Refractive", href: "/services/lasik-refractive" },
  { label: "Diabetic Eye Care", href: "/services/diabetic-eye-care" },
  { label: "Glaucoma", href: "/services/glaucoma" },
];

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Services",
    href: "/services",
    children: [
      ...FEATURED_SERVICES,
      { label: "All services", href: "/services" },
    ],
  },
  { label: "Clinics", href: "/clinics" },
  {
    label: "Gallery",
    href: "/gallery",
    children: [
      { label: "Photo Gallery", href: "/gallery" },
      { label: "Videos", href: "/videos" },
      { label: "Awards", href: "/awards" },
    ],
  },
  { label: "Patient Stories", href: "/patient-stories" },
  { label: "FAQs", href: "/faqs" },
  { label: "Contact", href: "/contact" },
];

export const FOOTER_COLUMNS: { title: string; links: NavLinkItem[] }[] = [
  {
    title: "Quick Links",
    links: [
      { label: "About", href: "/about" },
      { label: "Clinics", href: "/clinics" },
      { label: "Patient Stories", href: "/patient-stories" },
      { label: "Photo Gallery", href: "/gallery" },
      { label: "Videos", href: "/videos" },
      { label: "FAQs", href: "/faqs" },
    ],
  },
  { title: "Services", links: FEATURED_SERVICES },
  {
    title: "Clinics",
    links: CLINICS.map(({ slug, city, shortName }) => ({
      label: `${city} · ${shortName}`,
      href: `/clinics#${slug}`,
    })),
  },
];

export const LEGAL_LINKS: NavLinkItem[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Disclaimer", href: "/disclaimer" },
];
