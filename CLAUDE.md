# CLAUDE.md — Dr. Karan Bhatia Eye Care Website

Read this file first in every session, then the doc for your task:

| Doc | Read when |
|---|---|
| `docs/SPEC.md` | Building any feature, page, API, model; §8 for the 3D eye; §9 for mobile |
| `docs/DESIGN.md` | Writing any UI, styles or animation; §8 for the 3D eye |
| `docs/CONTENT.md` | Writing copy, seeding data, needing clinic/service facts |
| `docs/PLAN.md` | Deciding what to build next; tick boxes when done |
| `docs/PROMPTS.md` | Human-facing prompt sequence |
| `docs/reference/` | `home-desktop-hero.jpg`, `home-desktop-full.jpg` (approved design), `eye-prototype.js` (working three.js eye), `mockup.png` (original template) |

## Project in one paragraph
Redesign and rebuild of https://drkaranbhatia.com, the site of Dr. Karan Bhatia, a senior eye surgeon (premium cataract, cornea, keratoconus, LASIK) practising at 4 clinics in Meerut, Lucknow and Gorakhpur. The design is in `docs/reference/`. Its signature element is an **interactive 3D eye** in the hero that follows the visitor's cursor or finger, glances around and blinks when idle. Main business goal: **more appointment requests and calls, mostly from mobile users.**

## Stack (don't swap without asking)
- **Next.js (App Router, latest stable) + TypeScript strict**
- **Tailwind CSS v4** with tokens in `src/app/globals.css` `@theme`
- **MongoDB Atlas + Mongoose**, connection cached in `src/lib/db.ts`
- **three.js (vanilla, no react-three-fiber)** for the 3D eye only
- **GSAP + `@gsap/react` + ScrollTrigger**: hero/eye intro, reveals, counters
- **Zod**, **React Hook Form**, **Auth.js** (admin only), **Resend**, **lucide-react**
- **Vitest** (logic tests), **Playwright** (eye poster render, smoke tests)
- Deploy on **Vercel**; images via `next/image`

## Folder structure
```
src/
  app/
    (site)/            # public pages: page.tsx, about, services, services/[slug], clinics,
                       # gallery, videos, awards, patient-stories, faqs, contact,
                       # book-appointment, privacy-policy, disclaimer
    admin/             # protected dashboard
    api/               # appointments, feedback, auth/[...nextauth]
    dev/               # /dev/ui and /dev/eye playgrounds (blocked in production)
    layout.tsx globals.css sitemap.ts robots.ts manifest.ts
  components/
    ui/                # primitives
    layout/            # TopBar, Header, MobileNav, Footer, MobileCtaBar
    sections/          # Hero, FeatureStrip, ServicesGrid, MeetSurgeon, Testimonials,
                       # ClinicsSection, AwardsSection, CtaBand
    eye/               # EyeHero, EyeCanvas, eye-scene, eye-texture, eye-controller,
                       # useEyeCapability
    forms/             # AppointmentForm (panel/section/sheet/page), FeedbackForm
    motion/            # gsap.ts, Reveal, CountUp
  lib/                 # db, validators, queries, constants, seo, utils, email
  models/              # Mongoose models
  data/                # seed JSON
scripts/               # seed.ts, render-eye-poster.ts
public/images/eye-poster.webp
docs/
```

## Commands
```bash
npm run dev            # add -- -H 0.0.0.0 to test on your phone over Wi-Fi
npm run build          # must pass before any task is called done
npm run lint
npm run typecheck
npm run test           # vitest
npm run seed
npm run eye:poster     # regenerate public/images/eye-poster.webp
```

## Rules
1. **Mobile-first, always.** Write base styles for 375px, add `md:`/`lg:` for larger. Check every UI change at 360, 375, 768 and 1440. Inputs are 16px on mobile, tap targets at least 48px, no horizontal overflow.
2. **Server Components by default.** `"use client"` only for interactivity, forms, GSAP and the eye.
3. **3D eye rules:**
   - Only code in `components/eye/` imports `three`. Load it with `next/dynamic` (`ssr: false`) after first paint. It must never block LCP.
   - The poster image is always rendered first. Fall back to it for reduced motion, Save-Data, low memory or no WebGL.
   - Cap pixel ratio, pause when off-screen or the tab is hidden, idle the loop when still, and dispose everything on unmount.
   - Keep the controller (gaze, blink, saccades) as plain, unit-tested TypeScript, separate from React and three.
   - Stay visually faithful to `docs/reference/eye-prototype.js` and the hero image.
4. **GSAP** only in `components/motion/` or client components using `useGSAP({ scope })`. Honour `prefers-reduced-motion`. Set hidden states from JS, never CSS.
5. **No hardcoded colours, radii or shadows.** Use theme tokens.
6. **Medical facts and numbers come only from `docs/CONTENT.md` or the DB.** Never invent stats, qualifications, prices, success rates or testimonials. Missing content: `{/* TODO(content): … */}` + visible placeholder, and list it in your summary.
7. **No outcome guarantees or superlatives** ("100% success", "best surgeon").
8. **Phones are `tel:` links; WhatsApp is `https://wa.me/91…`.** The MobileCtaBar appears on every public page below `md`.
9. **Validate every API input with Zod**, rate-limit public POSTs, never leak DB errors.
10. **Personal data** only with a consent checkbox linking to `/privacy-policy`. Never log it in production.
11. **Old URLs keep working** through the 301 map in `next.config.ts` (SPEC.md §3).
12. **Accessibility:** landmarks, labels, focus rings, AA contrast, alt text. The eye canvas is `aria-hidden`.
13. `next/image` for images, `next/font` for fonts.
14. Small commits with conventional messages.
15. **Done means:** `build`, `lint`, `typecheck`, `test` pass; checked on mobile widths; PLAN.md box ticked; summary lists changes and any TODO(content).

## Environment variables
See `.env.example`. Never commit `.env.local`.