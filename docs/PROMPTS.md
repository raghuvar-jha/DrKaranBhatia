# PROMPTS.md — Prompt Sequence for Claude Code

How to use: open the repo in Claude Code and run the prompts **in order**, one task at a time. Review the diff and run the app (on your phone too, via the local network URL) before moving on. Claude reads `CLAUDE.md` automatically.

Tips:
- Attach `docs/reference/home-desktop-full.jpg` (or the hero image) for any visual task.
- Start a fresh session per phase to keep context clean.
- If output drifts: *"Compare against DESIGN.md §X and the reference image; list differences, then fix them."*
- Test on mobile with `npm run dev -- -H 0.0.0.0` and open `http://<your-laptop-ip>:3000` on your phone.

---

## Phase 0–1 · Setup & design system

### P0 — Scaffold
```
Read CLAUDE.md and docs/PLAN.md Phase 0.
Scaffold the project in the current folder: Next.js latest (App Router, TypeScript strict,
Tailwind v4, ESLint, src/ dir, @/* alias). Install the deps and dev deps listed in PLAN.md
Phase 0. Add npm scripts: typecheck, seed (tsx scripts/seed.ts), test (vitest),
eye:poster (tsx scripts/render-eye-poster.ts). Add Prettier + tailwind plugin.
Create .env.example from SPEC.md §11 and the folder structure from CLAUDE.md.
No UI yet. Run build/lint/typecheck and tick Phase 0 code tasks in PLAN.md.
```

### P1 — Tokens & fonts
```
Read DESIGN.md §2–5 and look at docs/reference/Home.jpg.
Set up the Tailwind v4 @theme tokens (colours, radii, shadows) in globals.css and load
Plus Jakarta Sans + Inter with next/font as CSS variables. Add cn() in lib/utils.ts.
<html lang="en-IN">, base body styles, focus-visible ring, skip link. Mobile-first base
sizes from the typography table (inputs 16px on mobile).
```

### P2 — UI primitives
```
Build the components in DESIGN.md §6 under src/components/ui, mobile-first: Button
(primary/outline/white/glass, 48px on mobile, 46px desktop, link or button), Input, Select,
Textarea, Checkbox (with label, leading icon, error, forwardRef), Card, Pill, IconTile,
SectionHeading, Container, StatsCard, ClinicCard, AwardCard, TestimonialCard.
Hover effects only inside @media (hover:hover). Create /dev/ui showing every variant.
Match the reference image styling exactly.
```

### P3 — Layout shell (mobile + desktop)
```
Using DESIGN.md §7 rows 1, 2, 11 and the MobileCtaBar, and CONTENT.md for contact data:
build TopBar (desktop only), Header (desktop: nav with Services/Gallery dropdowns, active
underline, Book button, sticky with shadow after 40px; mobile: 64px bar with logo, phone icon
button and hamburger), MobileNav drawer (focus trap, Esc to close, clinic phone list, Book
button), Footer (5 columns desktop, accordions on mobile) and MobileCtaBar (Call / WhatsApp /
Book, safe-area padding, appears after the hero CTAs leave the screen).
Nav items and contact info go in lib/constants.ts. Wire into app/(site)/layout.tsx.
Check at 360, 375, 768 and 1440.
```

### P4 — GSAP helpers
```
Read DESIGN.md §9. Create components/motion/gsap.ts (register ScrollTrigger + useGSAP),
<Reveal> (fade-up, optional child stagger, once) and <CountUp> ("45,000+" style strings,
keeps prefix/suffix and commas). gsap.matchMedia for reduced motion; content visible
without JS. Demo both on /dev/ui.
```

### P5 — Database & models
```
Read SPEC.md §4. Create lib/db.ts (cached Mongoose connection), all models in src/models
(guard against recompilation in dev), shared Zod schemas in lib/validators.ts (Indian
mobile normalisation). Seed JSON in src/data from CONTENT.md (use "TODO_VERIFY" for
unverified fields, invent nothing) and an idempotent scripts/seed.ts.
Add lib/queries.ts with typed, cache()-wrapped getters.
```

---

## Phase 3 · The 3D eye ⭐

### E1 — Port the prototype
```
Read DESIGN.md §8 and SPEC.md §8. Open docs/reference/eye-prototype.js — it's a working
three.js eye. Port it into TypeScript:
- src/components/eye/eye-texture.ts: the procedural sclera/iris texture, seeded and
  deterministic, with options for size (2048 desktop / 1024 mobile) and iris colours.
- src/components/eye/eye-scene.ts: buildEyeScene(canvas, { mobile }) returning
  { renderer, scene, camera, gaze, setPupil(), dispose() }. Same materials, cornea cap
  maths, lights, tone mapping and camera as the prototype. Pixel ratio capped (1.5 mobile, 2 desktop).
  Lower sphere segments on mobile.
- Make pupil size animatable with a uPupil uniform (onBeforeCompile patch or a separate
  pupil disc); remove the pupil from the baked texture if you go the disc route.
Render it on /dev/eye with a slider for pupil size and yaw/pitch, so I can check it looks
the same as docs/reference/Home.jpg.
```

### E2 — EyeCanvas lifecycle, capability check, poster
```
Build useEyeCapability() ("3d" | "static": WebGL support, prefers-reduced-motion,
navigator.connection.saveData, deviceMemory <= 2), EyeCanvas.tsx (client: creates the
scene, render loop with delta time, pauses when off-screen via IntersectionObserver or tab
hidden, idles the loop when nothing changes, fades in over the poster after the first frame,
disposes everything on unmount), and EyeHero.tsx (poster <Image priority>, rings, glowing dots,
shadow; mounts EyeCanvas with next/dynamic ssr:false after idle).
Write scripts/render-eye-poster.ts: Playwright opens /dev/eye and saves a transparent
800×800 WebP to public/images/eye-poster.webp (target < 60 KB).
Add an adaptive-quality monitor: if frame time > 28ms for 2s, drop pixel ratio to 1; if
still slow, swap to the static poster.
```

### E3 — Gaze controller
```
Build src/components/eye/eye-controller.ts as plain TypeScript (no React), driven by
EyeCanvas. Implement, per DESIGN.md §8 and SPEC.md §8 "Controller rules":
- pointer follow on desktop (window pointermove, passive), clamped yaw ±0.55 / pitch ±0.40
- touch drag on the hero for mobile, with touch-action: pan-y so vertical scroll still works;
  ease back to centre on release
- idle saccades after 3s without input (quick flicks, random 1.5–4s holds) + micro-tremor
- delta-time lerp so it behaves the same at 30 and 120 fps
- pupil light-reflex: smaller when the pointer is near the eye, bigger when far; brief
  shrink on tap
- input priority: hotspot focus > pointer/touch > tilt > idle
Add Vitest tests for clamping, lerp, priority and saccade scheduling (use fake timers).
Show the cursor/touch hint pill and hide it after the first interaction.
```

### E4 — Blink, tilt, hotspots
```
Add to the eye:
1. Blink every 4–7s (15% double-blink) using two eyelid meshes that close/open in ~150ms.
   Make the lid colour a config option (skin tone vs stylised teal; see PLAN.md open question 6).
   Fallback: quick scaleY squash. No blinking while a hotspot is focused.
2. Device-tilt mode: an "Enable motion" mini button on the eye (mobile only). On tap, request
   DeviceOrientationEvent permission where required (iOS), then map gamma/beta to gaze with smoothing.
   Never prompt automatically.
3. Hotspots: 3 anchor points (cornea, lens, retina) in eye space, projected to screen each
   frame. Desktop: dots on the eye + floating EyeHotspotChip cards positioned like the reference
   image; hover/click turns the eye to that point and expands the chip into a link to the
   service page. Mobile: chips in a horizontal scroll row under the eye; tap = same behaviour.
   Chips are real <button>/<a> elements, keyboard focusable; focusing one also turns the eye.
```

### E5 — Eye motion with GSAP
```
Add the eye intro and scroll behaviour from DESIGN.md §8 using GSAP inside useGSAP:
intro (scale 0.85 → 1, fade in, rotate from looking left to looking at the visitor, rings
draw in, chips stagger; 1.2s desktop / 0.9s mobile) and a ScrollTrigger on the hero that adds
a downward look (pitch offset 0 → 0.35) and scales the eye wrapper to 0.9 as the hero
scrolls away. Feed GSAP values into the controller (don't fight it). Everything off
under reduced motion. Then test on: Android Chrome, iOS Safari, desktop Chrome/Safari/Firefox,
reduced motion on, Save-Data on, WebGL disabled. Report results as a table.
```

---

## Phase 4 · Home page

### P6 — Hero
```
Attach docs/reference/Home.jpg. Build the Hero per DESIGN.md §7 row 3:
desktop 3 columns (copy · EyeHero · booking form panel); mobile stacked (pill → H1 → lead →
eye → hotspot chip row → full-width Book + Call → 3 mini-stats). The form panel can be a
static shell until P9. Add the hero copy GSAP stagger. Check 360/375/414/768/1024/1440.
```

### P7 — Home sections
```
Attach docs/reference/Home.jpg. Build in components/sections, using lib/queries:
FeatureStrip (2×2 on mobile), ServicesGrid (2-col mobile), MeetSurgeon (portrait placeholder,
bio, checklist, StatsCard with CountUp), Testimonials (CSS scroll-snap carousel on mobile with
peek), ClinicsSection (snap carousel on mobile, main clinic first), AwardsSection, CtaBand.
Wrap headings and cards in <Reveal>. Compare with the reference at desktop and list any
differences you couldn't resolve; for mobile follow DESIGN.md §7 and §10.
```

### P8 — Assemble home + metadata
```
Assemble app/(site)/page.tsx. Add generateMetadata, JSON-LD (Physician + MedicalClinic with
openingHoursSpecification), revalidate = 3600. Check the mobile budget in SPEC.md §9:
the eye chunk must load after LCP, the poster is the LCP image, no CLS from fonts or the canvas.
Report the JS sizes from the build output.
```

## Phase 5 · Appointments

### P9 — Appointment form + API
```
Read SPEC.md §5 and §9. Build AppointmentForm (RHF + shared Zod schema): name, phone,
email (optional), clinic, service (incl. "Not sure / General check-up"), date (disable days
the clinic is closed; monthly clinics show the call-to-confirm note), slot, message, consent,
honeypot. 16px inputs, autocomplete and inputmode set. Variants: "panel" (desktop hero),
"section" (#book on mobile), "sheet" (mobile bottom sheet opened by any Book button),
"page" (/book-appointment).
Build POST /api/appointments: Zod, honeypot, rate limit (Upstash or in-memory dev fallback),
save, Resend email, responses per SPEC.md. Success copy must not say "confirmed".
Fire analytics events. /book-appointment reads ?service= and ?clinic=.
```

## Phase 6 · Inner pages

### P10 — Services
```
Build /services and /services/[slug] (generateStaticParams, generateMetadata): breadcrumb,
hero with icon + Book CTA (pre-selects service), overview, symptoms, treatment option cards,
what-to-expect steps, recovery, FAQ accordion (FAQPage JSON-LD), related services, CtaBand.
Mobile-first. Missing content gets a visible placeholder + TODO(content).
```

### P11 — Remaining pages
```
Build /about, /clinics (lazy map embeds, schedules, call/directions), /patient-stories,
/faqs (accordion + FeedbackForm → /api/feedback), /contact, /gallery (grid + accessible
lightbox with swipe on mobile, category filter), /videos (facades), /awards,
/privacy-policy and /disclaimer (marked "Pending client approval"), not-found, error.
```

### P12 — Redirects, sitemap, robots, PWA
```
Add the 301 redirect map (SPEC.md §3) to next.config.ts with trailing-slash handling,
app/sitemap.ts, app/robots.ts, default + per-service OG images, security headers (CSP allowing
YouTube/Instagram embeds and analytics; three.js needs no external hosts), and a PWA manifest
(theme #1A9BA8, icons).
```

## Phase 7 · Admin

### P13 — Auth + appointments
```
Read SPEC.md §6. Auth.js credentials + bcrypt, admin seed, middleware for /admin/** and
admin APIs, simple admin layout (no GSAP, no 3D). /admin/appointments: server-paginated
table that becomes cards on mobile, filters, search, inline status, notes drawer, tel:
links, CSV export. Server actions with Zod.
```

### P14 — Content CRUD (stretch)
```
Admin CRUD for Testimonials, FAQs, Gallery, Videos, Awards, Clinics, Services, SiteSettings
with a shared form + table pattern. Testimonials need consentOnFile to publish.
revalidatePath after each change.
```

## Phase 8 · QA

### P15 — QA pass
```
Full QA against SPEC.md §9, §10, §12 and DESIGN.md §10, §12:
- every page at 360/375/414/768/1024/1440 vs the design
- the eye: all behaviours, fallbacks, battery (loop idles), memory (dispose on navigation)
- keyboard-only, labels, contrast, alt text, screen reader on eye hotspots
- reduced motion, Save-Data, WebGL off
- Lighthouse mobile; broken links; metadata; JSON-LD
- remove /dev/ui and /dev/eye (or block them in production)
Produce a findings checklist, fix what you can, list remaining TODO(content) items.
```

---

## Reusable mini-prompts
- **Match the design:** "Compare this section with docs/reference/home-desktop-full.jpg. List spacing, size, colour and alignment differences, then fix them."
- **Mobile check:** "Review this component at 360px and 375px against DESIGN.md §10. Fix overflow, tap targets, font sizes and anything hidden behind the MobileCtaBar."
- **Eye feels wrong:** "The eye feels [too jumpy / too slow / dead]. Adjust the controller constants (lerp, saccade timing, clamp) and explain each change."
- **Eye performance:** "Profile the eye on a throttled mobile CPU (4×). Report frame time and fix the biggest cost without changing how it looks."
- **Content audit:** "Grep for TODO(content) and TODO_VERIFY and give me a table: file, item, what we need from the client."
- **Medical copy draft:** "Draft patient-friendly copy for the {service} page using only the facts in docs/CONTENT.md plus general, widely accepted information. No guarantees, no statistics not in CONTENT.md. Mark it 'DRAFT — needs doctor review'."