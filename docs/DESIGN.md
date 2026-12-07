# DESIGN.md — Visual System

**References** (in `docs/reference/`):
- `home-desktop-hero.jpg`, `home-desktop-full.jpg` — **approved homepage design** (source of truth for layout)
- `eye-prototype.js` — working three.js 3D eye used to render the design (port this, don't start from zero)
- `mockup.png` — original "Medicare Clinic" template the design was adapted from

The site is **mobile-first**: most visitors are on Android phones in Uttar Pradesh. Design and build every section at 375px first, then scale up.

## 1. Principles
1. **Calm and clinical, not cold.** Lots of white, soft teal tints, one strong accent.
2. **Trust before decoration.** Real numbers, awards, clinic addresses and the doctor's face carry the page.
3. **The 3D eye is the signature.** It's the one "wow" moment. Everything else stays quiet so it stands out.
4. **Call is the conversion.** "Book" and "Call" are one tap away on every screen.
5. **Motion is a whisper**, except for the eye. Elements ease in once; nothing loops or blocks reading.

## 2. Colour tokens
In `src/app/globals.css`:
```css
@theme {
  --color-primary-50:  #EEF8F9;
  --color-primary-100: #D5EEF0;
  --color-primary-200: #A9DCE1;
  --color-primary-400: #3DB2BD;
  --color-primary-500: #1A9BA8;  /* main teal — buttons, links, accents */
  --color-primary-600: #13808C;  /* hover */
  --color-primary-700: #0F6670;  /* teal text on light teal bg */

  --color-navy-900: #0B2545;     /* headings, footer bg */
  --color-navy-800: #13315C;

  --color-ink:     #1E293B;      /* body text */
  --color-muted:   #64748B;      /* secondary text */
  --color-line:    #E2E8F0;      /* borders */
  --color-canvas:  #F6FAFB;      /* alternate section bg */
  --color-star:    #F5B301;
  --color-award:   #C98A00;  --color-award-bg: #FFF7E0;
  --color-whatsapp:#25D366;
  --color-danger:  #DC2626;
}
```
Rules:
- Headline pattern: line 1 `navy-900`, line 2 `primary-500` ("Clear Vision, / **Expert Care**").
- Never use `primary-500` for small text on `primary-50` (fails AA). Use `primary-700`.
- Teal bands (feature strip, CTA): `linear-gradient(110deg, primary-500, primary-600/700)`, white text.
- Hero background: `radial-gradient(900px 600px at 58% 45%, #E3F4F6, transparent 70%), linear-gradient(180deg, canvas, primary-50)`.

## 3. Typography
- **Headings:** Plus Jakarta Sans 600/700/800 (`next/font/google`, `display: swap`)
- **Body/UI:** Inter 400/500/600
- Phase 2 Hindi: Noto Sans Devanagari fallback.

| Token | Mobile (375) | Desktop (1440) | Weight | Use |
|---|---|---|---|---|
| `display` | 40px / 1.08 | 62px / 1.04, tracking -0.03em | 800 | Hero H1 |
| `h2` | 28px / 1.2 | 38px / 1.15, tracking -0.02em | 800 | Section titles |
| `h3` | 17px | 17–21px | 700 | Card titles |
| `stat` | 28px | 31–36px | 800 | Stat numbers (teal) |
| `lead` | 16px / 1.6 | 17.5px / 1.6 | 400 | Hero sub-copy |
| `body` | 15–16px / 1.55 | 15px | 400 | Default |
| `small` | 13px | 13.5px | 400/500 | Card meta |
| `pill` | 12.5px | 12.5px | 600 | Eyebrow pills |

**Form inputs must be ≥ 16px font on mobile** or iOS zooms in on focus.

## 4. Layout & spacing
- Container: `max-w-[1280px] mx-auto px-5 md:px-8 xl:px-0`.
- Section rhythm: `py-14 md:py-20 lg:py-[88px]`.
- Section header: eyebrow pill → h2 → optional lead. "View all →" link sits on the right on desktop and below the cards on mobile.
- Breakpoints: Tailwind defaults (`sm 640`, `md 768`, `lg 1024`, `xl 1280`). Test at **360, 375, 414, 768, 1024, 1280, 1440**.

## 5. Shape, border, shadow
```css
@theme {
  --radius-sm: 10px;  /* inputs */
  --radius-md: 12px;  /* buttons, tiles */
  --radius-lg: 16px;  /* cards */
  --radius-xl: 20px;  /* form panel */
  --radius-2xl: 24px; /* feature strip, CTA band, portrait */
  --shadow-card:  0 1px 2px rgb(15 23 42 / .04), 0 4px 16px rgb(15 23 42 / .06);
  --shadow-float: 0 12px 40px rgb(11 37 69 / .12);
  --shadow-teal:  0 6px 18px rgb(26 155 168 / .28);
}
```
Cards: white, `border-line`, `rounded-lg`, `shadow-card`. Hover (pointer devices only, `@media (hover:hover)`): `-translate-y-1.5`, `shadow-float`, `border-primary-200`.

## 6. Components (`components/ui`)
| Component | Spec |
|---|---|
| **Button** | `primary` (teal, `shadow-teal`), `outline` (white, teal text, `primary-200` border), `white` (on teal), `glass` (translucent white on teal). Heights: 46px desktop, **48px mobile**. Optional icon. |
| **Input / Select / DateInput** | 46–48px tall, leading lucide icon (`#94A3B8`), `rounded-sm`, focus ring `primary-200` + border `primary-500`. Visible label (can be visually hidden on the hero form, but present). |
| **Pill** | `bg-primary-50 text-primary-700 border-primary-100 rounded-full px-3 py-1 text-[12.5px] font-semibold` + 14px icon |
| **IconTile** | 48px (40px in compact rows), `rounded-md bg-primary-50 text-primary-500`, 24px icon |
| **ServiceCard** | IconTile → title → 2–3 line description → "Learn more →" |
| **StatsCard** | 2×2 grid with inner dividers; icon, teal number, muted label |
| **TestimonialCard** | 4:3 photo (or initials) with treatment pill and quote badge, 5 stars, quote, name, city |
| **ClinicCard** | city badge (uppercase teal), name, address, schedule box (`bg-canvas`, label above value), Call + Directions buttons. Main clinic: `border-primary-200` + faint gradient. |
| **AwardCard** | amber IconTile, title, one-line description. Logos card: navy bg, white wordmarks. |
| **EyeHotspotChip** | frosted white card (`bg-white/85 backdrop-blur border-white shadow-float rounded-[14px]`), small IconTile, title + subtitle |
| **MobileCtaBar** | fixed bottom, 3 equal buttons Call / WhatsApp / Book, `pb-[env(safe-area-inset-bottom)]`, white bg, top border + shadow |

### Icons (lucide-react)
Cataract `ScanEye` · Cornea `CircleDot` · Keratoconus `Eye` · LASIK `Glasses` · Diabetic/retina `Droplets` · Glaucoma `Gauge` · Clinic `Building2` · Location `MapPin` · Directions `Navigation` · Awards `Award` · Surgeries `Activity` · Booking `CalendarCheck` · WhatsApp `MessageCircle` (green) · Verified `BadgeCheck`. Social icons are custom inline SVGs (lucide has no brand icons).

## 7. Homepage sections (see `home-desktop-full.jpg`)
| # | Section | Desktop (≥1024) | Mobile (<768) |
|---|---|---|---|
| 1 | **Top bar** | address · phone · email … "4 clinics · Meerut · Lucknow · Gorakhpur" | Hidden |
| 2 | **Header** | logo, nav with Services ▾ / Gallery ▾, active underline, Book button; sticky, gains shadow after 40px scroll | 64px: logo (mark + name), **phone icon button**, hamburger → full-height drawer with nav, clinic phones, Book button |
| 3 | **Hero** | 3 columns `440px / 1fr / 360px`: copy · 3D eye stage · booking form | Stacked: pill → H1 → lead → **eye (min(86vw, 340px))** → hotspot chips in a horizontal scroll row → 2 full-width CTAs (Book, Call) → 3 mini-stats in a row. Form is **not** in the hero; "Book" scrolls to / opens the form. |
| 4 | **Feature strip** | teal band overlapping hero by 92px, 4 items with dividers | 2×2 grid, overlaps hero by 40px, no dividers |
| 5 | **Services** | 6 cards in one row | 2-column grid (6 cards), "View all" button below |
| 6 | **Meet your surgeon** | portrait · bio + checklist · stats card | portrait (4:5) → bio → checklist → stats 2×2 |
| 7 | **Patient stories** | 3 cards | horizontal snap carousel (85% card width, peek next), dots |
| 8 | **Our clinics** | 4 cards | horizontal snap carousel; main clinic first |
| 9 | **Awards** | 2 award cards + logos card | stacked |
| 10 | **CTA band** | icon · text · 3 buttons | stacked, full-width buttons |
| 11 | **Footer** | 5 columns | logo + blurb + socials, then accordions (Quick links, Services, Clinics), contact always open; extra bottom padding for the MobileCtaBar |
| — | **MobileCtaBar** | — | fixed bottom, shown after scrolling past the hero CTAs |
| — | **Booking form (mobile)** | — | own section right after the feature strip, id `#book`; also used in a bottom sheet when "Book" is tapped |

## 8. The 3D eye (signature element)
### Look
- Eyeball with white-to-warm sclera and faint vessels toward the back; **teal-blue iris** with radial fibres, crypts and a **golden ring around the pupil**; dark limbal ring; black pupil; clear **bulging cornea** with crisp highlights from studio-style lighting.
- Sits on concentric rings: solid 430px (30% teal), dashed 520px, faint 610px, with 3 small glowing dots on the rings. Soft navy shadow beneath.
- Desktop size 400px; tablet 340px; mobile `min(86vw, 340px)`.

### Behaviour (all smoothed with lerp ≈ 0.08 per frame)
| Behaviour | Desktop | Mobile / touch |
|---|---|---|
| **Gaze follow** | follows the mouse anywhere on the page; yaw ±0.55 rad, pitch ±0.40 rad | follows the finger anywhere on the page, even while scrolling; 0.8s after release eases back to centre |
| **Device tilt** | — | optional: gentle gaze from device orientation (`deviceorientation`). Always on, with no button. iOS needs permission, so the first tap on the eye asks for it; never prompt on load |
| **Idle glances** | after 3s of no input, quick random glances (saccades) every 1.5–4s, each a ~120ms flick to a nearby point, then a hold | same; this is the main "alive" behaviour on mobile |
| **Micro-tremor** | tiny constant noise (±0.01 rad) so it never looks frozen | same |
| **Blink** | every 4–7s a quick blink (~150ms): eyeball squashes `scaleY 1 → 0.08 → 1` behind two lid-coloured arcs, or a simple eyelid mesh. Double-blink sometimes. | same |
| **Pupil reaction** | pupil shrinks (0.8×) as the cursor gets close to the eye, widens (1.15×) when far ("light reflex") | pupil shrinks briefly on tap |
| **Intro** (GSAP, once) | eye scales 0.85 → 1 and fades in while rotating from looking left to looking at the visitor (1.2s, `power3.out`), then the rings draw in and the chips stagger in | same, shorter (0.9s) |
| **Scroll** (GSAP ScrollTrigger) | as the hero scrolls away, eye tilts to look down at the content (pitch → +0.35) and scales to 0.9 | same, smaller values |
| **Hotspots** (removed at the client's request, Dec 2026) | 3 dots anchored to 3D points (cornea, lens, retina) projected to screen each frame; hover/click a chip → eye turns to that spot and the chip expands to a link card ("Cornea care → /services/cornea-clinic") | chips are a horizontal row under the eye; tapping one turns the eye toward that spot and shows the link |
| **Cursor hint** | pill: "Move your cursor — the eye follows you" (hidden after first mouse move) | "Touch and drag — the eye follows you" |

### Quality and fallbacks
- **Poster first:** a pre-rendered WebP of the eye (`/images/eye-poster.webp`, transparent) is the server-rendered image and the LCP candidate. The 3D canvas fades in over it once loaded, so there's no layout shift and no blank box.
- **Static only** (no WebGL) when any is true: `prefers-reduced-motion: reduce`, `navigator.connection.saveData`, WebGL unavailable, `deviceMemory ≤ 2`. In that case show the poster with a slow CSS float and keep the hotspot chips working.
- Reduced motion with WebGL allowed is still static: no idle glances, no blink, no scroll tilt.
- Pause rendering when off-screen (IntersectionObserver) or the tab is hidden.

## 9. Motion (GSAP) for everything else
Register once in `components/motion/gsap.ts` (`ScrollTrigger`, `useGSAP`).
| Where | Animation | Timing |
|---|---|---|
| Hero copy | pill, H1 lines, lead, CTAs, mini-stats stagger up (y 24→0, autoAlpha) | 0.8s `power3.out`, stagger 0.08 |
| Hero form | slides in from x 24 | 0.8s, delay 0.3 |
| Section heads & cards | `<Reveal>` fade-up y 32, cards stagger 0.06, start `top 85%`, `once` | 0.7s |
| Stats | `<CountUp>` keeps "+", commas | 1.6s `power2.out`, once |
| Header | shadow class after 40px scroll | — |

Rules: `gsap.matchMedia()` for reduced motion · initial hidden states set from JS, never CSS · no scroll-jacking, no pinning, no text parallax · all GSAP in `useGSAP({ scope })`.

## 10. Mobile checklist (every section)
- Works at **360px** without horizontal scroll (only intended carousels scroll sideways).
- Tap targets ≥ 48px, at least 8px apart.
- Body text ≥ 15px, inputs 16px.
- Phone numbers are `tel:` links; WhatsApp is a `wa.me` link.
- Carousels use CSS `scroll-snap`, not JS sliders; show a peek of the next card.
- Content isn't hidden behind the MobileCtaBar (add bottom padding to the page).
- Images sized with `sizes` so phones don't download desktop images.
- Hover-only effects are wrapped in `@media (hover:hover)`.
- Test on a real mid-range Android in Chrome, and on iOS Safari.

## 11. Imagery
- Doctor: high-res portrait (4:5) + 1 candid clinic/OT photo. From the client.
- Clinic photos from the existing gallery. No stock photos of other doctors.
- Patient photos only with written consent; otherwise initials avatars.
- All via `next/image` (AVIF/WebP).

## 12. Accessibility
AA contrast · visible focus ring `ring-2 ring-primary-400 ring-offset-2` · skip link · real `<label>`s · `aria-expanded` on menus and accordions · eye `<canvas aria-hidden="true">` with hotspots as real `<button>`s and `<a>`s · `lang="en-IN"` · drawer traps focus and closes on Esc.