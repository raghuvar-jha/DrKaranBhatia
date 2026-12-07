const isDev = process.env.NODE_ENV === "development";

const analytics =
  "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com";

/**
 * Inline scripts are allowed because pages are prerendered: the nonces that would
 * replace them need every page to be rendered per request.
 */
const policy = {
  "default-src": "'self'",
  "script-src": `'self' 'unsafe-inline' https://*.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src": "'self' 'unsafe-inline'",
  "img-src": `'self' data: blob: ${analytics}`,
  "font-src": "'self'",
  "connect-src": `'self' ${analytics}${isDev ? " ws:" : ""}`,
  // Videos, and the clinics' maps.
  "frame-src":
    "https://www.youtube-nocookie.com https://www.youtube.com https://www.instagram.com https://maps.google.com https://www.google.com",
  "worker-src": "'self' blob:",
  "manifest-src": "'self'",
  "object-src": "'none'",
  "base-uri": "'self'",
  "form-action": "'self'",
  "frame-ancestors": "'none'",
};

export const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: Object.entries(policy)
      .map(([directive, sources]) => `${directive} ${sources}`)
      .join("; "),
  },
  // Browsers ignore it over plain http.
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    // The eye in the hero follows the phone's tilt.
    value:
      "accelerometer=(self), gyroscope=(self), camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];
