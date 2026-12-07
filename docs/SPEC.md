# SPEC.md — Functional & Technical Specification

## 1. Goals
1. Increase appointment requests (form + call + WhatsApp) — primary KPI.
2. Present Dr. Bhatia's expertise credibly: experience, surgery volume, awards, patient stories.
3. Make each clinic's location and schedule easy to find (4 clinics, different days).
4. Keep SEO from the existing site (301 old URLs) and improve local search for "eye surgeon Meerut", "cataract surgery Meerut", etc.
5. Give the clinic staff a simple admin to see and manage appointment requests and update content.

**Non-goals (v1):** online payments, real-time slot booking/calendar sync, patient login, telemedicine, blog CMS (blog is phase 2).

## 2. Users
- **Patients / family members** — mostly mobile, often older or booking for parents; English + Hindi readers.
- **Referring doctors** — want credentials and contact.
- **Clinic staff (admin)** — review appointment requests, call back, mark status.

## 3. Sitemap & routes
| Route | Purpose | Data source |
|---|---|---|
| `/` | Home (sections per DESIGN.md §7, 3D eye hero per §8) | DB + static |
| `/about` | Bio, philosophy, training/qualifications, memberships | static MDX/JSON |
| `/services` | All services grid | `Service` |
| `/services/[slug]` | Service detail: what it is, symptoms, treatment options, procedure steps, recovery, FAQs, CTA | `Service` |
| `/clinics` | All 4 clinics, schedules, map embeds, call buttons | `Clinic` |
| `/gallery` | Photo gallery (filter: clinic, events, OT) | `GalleryItem` |
| `/videos` | Video grid (YouTube / Instagram reels) | `Video` |
| `/awards` | Awards & recognitions | `Award` |
| `/patient-stories` | Testimonials (+ video testimonials) | `Testimonial` |
| `/faqs` | FAQs grouped by category + feedback form | `Faq`, `Feedback` |
| `/contact` | Contact details, clinic quick list, contact form | `Clinic` |
| `/book-appointment` | Full-page appointment form | `Clinic`, `Service` |
| `/privacy-policy`, `/disclaimer` | Legal | static |
| `/admin/*` | Protected dashboard | all |

### Redirect map (301, in `next.config.ts`)
```
/about-us/                     → /about
/services/                     → /services
/cataract-surgery/             → /services/cataract-surgery
/cornea-clinic/                → /services/cornea-clinic
/keratoconus/                  → /services/keratoconus
/lasik-refractive/             → /services/lasik-refractive
/diabetic-eye-care/            → /services/diabetic-eye-care
/glaucoma-diagnose-management/ → /services/glaucoma
/refraction/                   → /services/refraction
/photo-gallery/                → /gallery
/video/                        → /videos
/awards/                       → /awards
/contact-us/                   → /contact
/appointment/                  → /book-appointment
/happy-patients/               → /patient-stories
/faqs-feedback/                → /faqs
```
Before launch, crawl the live site (or check Google Search Console) for any other indexed URLs and add them.

## 4. Data models (Mongoose, `src/models/`)
All models: `timestamps: true`. Content models have `isPublished: boolean` and `order: number`.

### Appointment
```ts
{
  name: string;              // required, 2–80 chars
  phone: string;             // required, Indian mobile: /^[6-9]\d{9}$/ after stripping +91/0/spaces
  email?: string;
  age?: number;              // 0–120
  clinic: ObjectId<Clinic>;  // required
  service?: ObjectId<Service> | null;   // "Not sure / General check-up" allowed
  preferredDate: Date;       // required, today..+60 days, must fall on a day the clinic is open
  preferredSlot?: "morning" | "afternoon";
  message?: string;          // max 500
  consent: true;             // required
  status: "new" | "contacted" | "confirmed" | "completed" | "cancelled" | "no-show";
  notes?: string;            // staff-only
  source: "hero-form" | "home-section" | "booking-sheet" | "book-page" | "service-page" | "contact-page";
  utm?: { source?: string; medium?: string; campaign?: string };
}
```
Indexes: `{ status: 1, createdAt: -1 }`, `{ phone: 1 }`.

### Clinic
```ts
{ name, slug, city, address, mapUrl, mapEmbedUrl?, phones: string[], whatsapp?,
  schedule: { day: 0-6, sessions: { start: "09:00", end: "10:30" }[] }[],
  visitFrequency?: string,   // e.g. "Once a month — call to confirm date"
  isPrimary: boolean, order, isPublished }
```

### Service
```ts
{ title, slug, icon /* lucide name */, shortDescription, heroDescription,
  overview /* markdown */, symptoms: string[], treatments: { name, description }[],
  procedureSteps?: { title, description }[], recovery? /* markdown */,
  faqs: { q, a }[], seo: { title, description }, featuredOnHome: boolean, order, isPublished }
```

### Testimonial
`{ name, city?, treatment?, rating (1–5), quote, photoUrl?, videoUrl?, consentOnFile: boolean, featured, order, isPublished }`
→ only publish when `consentOnFile === true`.

### Faq — `{ question, answer, category: "general"|"cataract"|"cornea"|"lasik"|"appointments"|…, order, isPublished }`
### Feedback — `{ name, phone?, email?, rating?, message, status: "new"|"read" }`
### GalleryItem — `{ title?, imageUrl, alt, category: "clinic"|"surgery"|"events"|"awards", order, isPublished }`
### Video — `{ title, platform: "youtube"|"instagram", url, thumbnailUrl?, order, isPublished }`
### Award — `{ title, organisation, year?, description?, imageUrl?, order, isPublished }`
### AdminUser — `{ email, passwordHash (bcrypt), name, role: "admin"|"staff" }`
### SiteSettings (single doc) — `{ primaryPhone, landline, email, whatsapp, socials: {instagram, facebook, youtube, x}, stats: {label, value, suffix}[] }`

## 5. Appointment flow
1. Patient fills form (hero panel, `/book-appointment`, or service page CTA — service pre-selected).
2. Client-side Zod validation; date picker disables days the chosen clinic is closed (from `Clinic.schedule`). For monthly-visit clinics (Lucknow, Gorakhpur), show the note "Visits once a month — our team will call you with the next date" instead of restricting days.
3. `POST /api/appointments` → server Zod validation → honeypot field check → rate limit (5 requests / 10 min / IP) → save with `status: "new"`.
4. Send email to clinic inbox (Resend) with all details; optional WhatsApp click-to-chat link in the email.
5. Show success state: "Request received. Our team will call you on 98xxxxxx12 within working hours to confirm." + Call now button. **Never** say the appointment is confirmed.
6. Admin sees it in `/admin/appointments`, calls patient, updates status.

API responses: `201 { ok: true, id }` · `400 { ok: false, errors }` · `429` · `500 { ok: false, message: "Something went wrong. Please call …" }`.

## 6. Admin (`/admin`)
- Login (Auth.js credentials, bcrypt, session JWT). Middleware protects `/admin/**` and admin API routes.
- **Appointments**: table with filters (status, clinic, date range), search by name/phone, status dropdown, notes, CSV export, one-tap `tel:` link.
- **Content CRUD** (phase 2): Services, Clinics, Testimonials, FAQs, Gallery, Videos, Awards, Site Settings.
- **Feedback inbox**.
- Public pages use ISR: `revalidate = 3600`, plus `revalidatePath()` after admin edits.

## 7. SEO
- `generateMetadata` per page; titles like `Cataract Surgery in Meerut | Dr. Karan Bhatia, Eye Surgeon`.
- JSON-LD: `Physician` (Dr. Bhatia) on home/about, `MedicalClinic` per clinic (address, phone, openingHoursSpecification), `MedicalProcedure`/`MedicalWebPage` on service pages, `FAQPage` on FAQ sections, `BreadcrumbList`.
- `sitemap.ts` (includes service slugs), `robots.ts` (disallow `/admin`, `/api`).
- Open Graph image per page (static default + service-specific).
- Google Business Profile links on each clinic card.

## 8. 3D Eye — technical spec
Behaviour and look are in DESIGN.md §8. This section covers how to build it.

### Stack
- **three.js (vanilla)** inside a client component. No react-three-fiber, to keep the bundle small and the code close to `docs/reference/eye-prototype.js`.
- Loaded with `next/dynamic(() => import("./EyeCanvas"), { ssr: false })` **after** first paint (`requestIdleCallback` or after the hero has rendered), so it never blocks LCP.
- Import only what's needed from `three` (tree-shaken) plus `RoomEnvironment` from `three/examples/jsm/environments/RoomEnvironment.js`.
- Budget: ≤ 170 KB gzipped for the eye chunk; 0 KB of downloaded textures (all procedural).

### Files
```
src/components/eye/
  EyeHero.tsx          # server-safe wrapper: poster <Image>, rings, chips, hint; mounts EyeCanvas lazily
  EyeCanvas.tsx        # "use client" — creates renderer, owns lifecycle, exposes ref API
  eye-scene.ts         # pure three.js: buildEye(), textures, lights, camera (ported from the prototype)
  eye-texture.ts       # procedural sclera/iris canvas texture (seeded, deterministic)
  eye-controller.ts    # gaze target logic: pointer, touch, tilt, idle saccades, blink, pupil, hotspot focus
  hotspots.ts          # 3D anchor points + screen projection
  useEyeCapability.ts  # decides "3d" | "static" (WebGL, reduced motion, saveData, deviceMemory)
public/images/eye-poster.webp   # transparent pre-render (generate with scripts/render-eye-poster.ts via Playwright)
```

### Scene build (from the prototype)
- Eyeball `SphereGeometry(1, 96, 96)` (64×64 on mobile) with `MeshPhysicalMaterial` (map = procedural texture, roughness 0.42, clearcoat 1, envMapIntensity 0.55). The iris is painted at the +Y pole, and the mesh is rotated so it faces the camera.
- Cornea: clear spherical cap (r = 0.65, centre y = 0.451, thetaLength 0.878) with `MeshPhysicalMaterial` opacity 0.07, clearcoat 1, envMapIntensity 3, `depthWrite: false`.
- **Pupil size** must be animatable: draw the pupil in a small `onBeforeCompile` shader patch (or a separate dark disc under the cornea) with a `uPupil` uniform (0.8–1.2), rather than baking it into the texture.
- **Blink**: two eyelid meshes (partial spheres, skin-tone `#E8C9B5` → or brand-neutral `#D5EEF0` if the client prefers a stylised look; ask) that rotate closed/open; fallback is a quick `scaleY` squash.
- Lighting: PMREM `RoomEnvironment` + key directional (white, top-left) + rim directional (teal `#9FE3E8`, back-right) + low ambient. `ACESFilmicToneMapping`, exposure 1.05, sRGB output.
- Camera: perspective fov 30, z 4.4. Transparent background (`alpha: true`).

### Controller rules
- One `target {yaw, pitch}` and one `current`. Each frame: `current += (target - current) * 0.08` (use delta time so it's frame-rate independent).
- Input priority: hotspot focus > active pointer/touch > device tilt (if enabled) > idle saccades.
- Clamp yaw ±0.55, pitch ±0.40.
- Pointer: `pointermove` on `window` (passive), mapped relative to the eye's centre.
- Touch: passive touch events anywhere on the page (pointer events are cancelled once a scroll starts), so the gaze follows the finger in every direction while vertical page scroll still works. `touch-action: pan-y` around the eye. A tap holds the gaze for 0.8s.
- Tilt: listen to `deviceorientation` on touch devices as soon as the eye is live (on iOS, after `DeviceOrientationEvent.requestPermission()` on the first tap on the eye). Map gamma/beta to yaw/pitch with smoothing.
- Idle: after 3s with no input, schedule saccades with random 1.5–4s holds.
- Blink: random 4–7s; 15% chance of a double blink. Skip blinking while a hotspot is focused.
- ScrollTrigger on the hero sets a `scrollPitch` offset (0 → 0.35) and the canvas wrapper's scale (1 → 0.9).

### Performance
- `renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2))`.
- Render loop runs only while visible (IntersectionObserver) and `document.visibilityState === "visible"`.
- Stop rendering when the eye is still (no input, no blink, current ≈ target) and restart on change, to save battery.
- If average frame time > 28ms for 2s, drop pixel ratio to 1; if still over 66ms, switch to static poster (not at 33ms: battery savers cap phones at 30fps).
- Dispose geometry, materials, textures and renderer on unmount.
- The canvas fades in over the poster (`opacity 0 → 1`, 400ms) only after the first frame renders.

### Testing
- Unit test the controller math (clamping, lerp, priority) with Vitest.
- Manual: Chrome desktop, Safari macOS, Android Chrome (mid-range), iOS Safari, Firefox; reduced-motion on; Save-Data on; WebGL disabled.

## 9. Mobile-first requirements
- Build every component mobile-first; desktop styles via `md:` / `lg:`.
- Mobile layout per DESIGN.md §7 and checklist §10.
- **Performance budgets (mobile, 4G, mid-range Android):** LCP < 2.5s · INP < 200ms · CLS < 0.05 · JS on first load < 180 KB gz (eye chunk loads after) · hero poster < 60 KB.
- Booking form on mobile: in-page section `#book` + bottom-sheet variant; native `<input type="date">`, `inputmode="numeric"` and `autocomplete="tel"` on phone, `autocomplete="name"` on name.
- MobileCtaBar on every public page below `md`.
- PWA basics: `manifest.webmanifest`, theme colour `#1A9BA8`, icons. Offline mode isn't needed.

## 10. Non-functional
- **Performance**: Lighthouse mobile ≥ 90 Perf, ≥ 95 A11y/SEO/Best Practices. Lazy-load video embeds (click-to-load facade).
- **Security**: Zod validation, rate limiting (Upstash Ratelimit or in-memory fallback in dev), honeypot, security headers (CSP, X-Frame-Options), env secrets only on server.
- **Privacy (India DPDP Act 2023)**: consent checkbox + privacy policy describing what's collected, why, retention period, and contact for deletion requests. Don't store more than needed. *(Have the client confirm the policy text — this spec is not legal advice.)*
- **Medical advertising**: India's NMC professional-conduct rules restrict how doctors may promote themselves. Before launch, the client should confirm what's acceptable for testimonials, claims and before/after content. Avoid superlatives and guarantees.
- **Analytics**: GA4 or Plausible; track events `appointment_submit`, `call_click`, `whatsapp_click`, `directions_click`.
- **Browser support**: last 2 versions of Chrome/Safari/Firefox/Edge, Android Chrome 90+.

## 11. Environment variables (`.env.example`)
```
MONGODB_URI=
AUTH_SECRET=
AUTH_URL=http://localhost:3000
RESEND_API_KEY=
APPOINTMENT_NOTIFY_EMAIL=
RESEND_FROM_EMAIL=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GA_ID=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
ADMIN_SEED_EMAIL=
ADMIN_SEED_PASSWORD=
```

## 12. Definition of done (per feature)
- Built mobile-first; matches DESIGN.md and the reference images at 360, 375, 768, 1024 and 1440px
- Keyboard-navigable, labelled, AA contrast
- `build`, `lint`, `typecheck` pass
- No hardcoded content that belongs in CONTENT.md/DB
- Reduced-motion respected
- PLAN.md checkbox ticked