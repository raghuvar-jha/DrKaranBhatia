/** The old site's pages, and where each one is now. SPEC.md §3. */
export const OLD_PAGES: Record<string, string> = {
  "/about-us": "/about",
  "/cataract-surgery": "/services/cataract-surgery",
  "/cornea-clinic": "/services/cornea-clinic",
  "/keratoconus": "/services/keratoconus",
  "/lasik-refractive": "/services/lasik-refractive",
  "/diabetic-eye-care": "/services/diabetic-eye-care",
  "/glaucoma-diagnose-management": "/services/glaucoma",
  "/refraction": "/services/refraction",
  "/photo-gallery": "/gallery",
  "/video": "/videos",
  "/contact-us": "/contact",
  "/appointment": "/book-appointment",
  "/happy-patients": "/patient-stories",
  "/faqs-feedback": "/faqs",
  // Not in the spec. No service of ours matches the last two.
  "/home": "/",
  "/squint-treatment": "/services",
  "/pediatric-opthal": "/services",
};

/**
 * The old site's addresses end in a slash. With `skipTrailingSlashRedirect`, they
 * take one redirect rather than two: first to lose the slash, then to the new page.
 */
export const redirects = [
  ...Object.entries(OLD_PAGES).map(([source, destination]) => ({
    source: `${source}{/}?`,
    destination,
    statusCode: 301 as const,
  })),
  // Everything else: one address per page, as Next.js would do itself.
  { source: "/:path+/", destination: "/:path+", permanent: true },
];
