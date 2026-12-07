# PLAN.md — Build Plan

Tick boxes as tasks complete. Each phase ends with a working, deployable build.
Estimates assume one intern working with Claude Code. **Build and check every UI task at 375px first.**

## Phase 0 — Setup (Day 1)
- [x] Create Next.js app (TypeScript, App Router, Tailwind, ESLint, `src/` dir, `@/*` alias)
- [x] Install deps: `mongoose zod react-hook-form @hookform/resolvers gsap @gsap/react three lucide-react clsx tailwind-merge next-auth bcryptjs resend`
- [x] Dev deps: `@types/three vitest tsx prettier prettier-plugin-tailwindcss playwright`
- [x] Scripts: `typecheck`, `seed`, `test`, `eye:poster`
- [x] Copy `CLAUDE.md`, `docs/`, `.env.example`; check `docs/reference/` has the design images and `eye-prototype.js`
- [ ] MongoDB Atlas cluster + `MONGODB_URI` in `.env.local`
- [ ] GitHub repo + Vercel project; preview deploys working
- [ ] Send client the "Assets needed" list from CONTENT.md

## Phase 1 — Design system & layout (Days 2–3)
- [x] Tailwind `@theme` tokens + fonts (DESIGN.md §2–5)
- [x] UI primitives incl. Pill, IconTile, StatsCard, ClinicCard, AwardCard (DESIGN.md §6)
- [x] TopBar (desktop), Header (desktop nav + mobile 64px header), MobileNav drawer, Footer (mobile accordions), MobileCtaBar
- [x] `/dev/ui` page showing all primitives at mobile and desktop widths (remove before launch)
- [x] GSAP setup: `gsap.ts`, `<Reveal>`, `<CountUp>`, reduced-motion support

## Phase 2 — Data layer (Days 4–5)
- [x] `lib/db.ts` cached connection
- [x] Mongoose models (SPEC.md §4) + shared Zod schemas
- [x] Seed JSON from CONTENT.md; idempotent `scripts/seed.ts`
- [x] `lib/queries.ts` typed getters with `cache()`

## Phase 3 — 3D eye (Days 6–9) ⭐
- [x] Port prototype into `eye-texture.ts` + `eye-scene.ts` (deterministic seeded texture)
- [x] `EyeCanvas` lifecycle: lazy load, pixel-ratio cap, visibility pause, dispose on unmount
- [x] `useEyeCapability` → "3d" | "static"; poster fallback
- [x] `scripts/render-eye-poster.ts` → `public/images/eye-poster.webp`
- [x] `eye-controller.ts`: pointer follow, touch drag, idle saccades, micro-tremor, delta-time lerp
- [x] Animatable pupil (`uPupil`) + light-reflex behaviour
- [x] Blink (eyelids or squash fallback)
- [x] Device-tilt mode always on (iOS asks on the first tap on the eye)
- [x] Hotspots: 3D anchors → screen positions, chips (desktop floating / mobile row), focus-turn + link
- [x] GSAP intro + ScrollTrigger look-down
- [x] Adaptive quality (frame-time monitor → lower DPR → static)
- [x] Vitest for controller math
- [ ] Device test: Android mid-range, iPhone Safari, desktop Chrome/Safari/Firefox, reduced motion, Save-Data

## Phase 4 — Home page (Days 10–12)
- [x] Hero: copy, `EyeHero`, booking form panel (desktop) / CTAs (mobile)
- [x] Feature strip (4 items desktop, 2×2 mobile)
- [x] Services grid (6 → 2-col mobile)
- [x] Meet your surgeon (portrait, bio, checklist, stats)
- [x] Patient stories (3 cards → snap carousel)
- [x] Our clinics (4 cards → snap carousel)
- [x] Awards
- [x] CTA band
- [x] Reveal / CountUp animations
- [x] Compare against `home-desktop-full.jpg` and at 360/375/414/768/1024/1440

## Phase 5 — Appointments (Days 13–14)
- [x] AppointmentForm (RHF + Zod, clinic-aware dates, honeypot, consent, 16px inputs, autocomplete)
- [x] Variants: hero panel (desktop), `#book` section + bottom sheet (mobile), full page
- [x] `POST /api/appointments` (validation, rate limit, save, email)
- [x] Success/error states; analytics events
- [x] `/book-appointment` with `?service=` / `?clinic=`

## Phase 6 — Inner pages (Days 15–18)
- [x] `/services` + `/services/[slug]`
- [x] `/about`, `/clinics`, `/patient-stories`, `/faqs` (+ feedback API), `/contact`
- [x] `/gallery` (lightbox, swipe on mobile), `/videos` (facades), `/awards`
- [x] `/privacy-policy`, `/disclaimer`, `not-found`, `error`

## Phase 7 — Admin (Days 19–21)
- [x] Auth.js credentials login, middleware guard, admin seed
- [x] Appointments table: filters, search, status, notes, CSV export, `tel:` links (usable on a phone, since staff will use it from mobile)
- [ ] Feedback inbox
- [ ] (Stretch) Content CRUD + `revalidatePath`

## Phase 8 — SEO, QA & launch (Days 22–24)
- [ ] Metadata, OG images, sitemap, robots, JSON-LD validated
- [x] 301 redirect map; crawl old site for missed URLs
- [ ] Mobile performance budget met (SPEC.md §9): LCP, INP, CLS, JS size
- [ ] Lighthouse mobile ≥ 90 / 95 / 95 / 95
- [ ] Accessibility pass (axe + keyboard + screen reader on the eye hotspots)
- [ ] Security headers, rate limits, no PII in logs
- [x] PWA manifest + icons
- [ ] Client content sign-off (all ⚠ VERIFY resolved)
- [ ] Production env, domain, analytics, Search Console
- [ ] Post-launch: watch 404s, form submissions and Core Web Vitals for 2 weeks

## Phase 9 — Later
- [ ] Hindi version (`next-intl`)
- [ ] Blog / eye-health articles
- [ ] WhatsApp Business API auto-acknowledgement
- [ ] Real slot availability per clinic

## Open questions for client
1. Which phone number is the main CTA everywhere?
2. Appointment emails to one inbox or per clinic?
3. Are testimonials and before/after content approved for publishing?
4. Domain/hosting access (DNS provider)?
5. Who updates content after launch: full CMS or just the appointments admin?
6. **3D eye:** realistic skin-tone eyelids for the blink, or a stylised teal look?
7. **3D eye:** keep the teal-blue iris (brand colour) or a natural brown iris?
8. Is there an existing eye animation on the current site we should match?