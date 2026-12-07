# CONTENT.md — Content Inventory (source of truth for copy & seed data)

Collected from the live site https://drkaranbhatia.com on 7 Dec 2026.
Items marked **⚠ VERIFY** must be confirmed with Dr. Bhatia's team before launch.

## Doctor
- **Name:** Dr. Karan Bhatia
- **Title:** Senior Eye Surgeon
- **Super-specialities:** Premium cataract surgery, corneal diseases & infections, corneal transplantation
- **Also treats:** Dry eye, keratoconus, secondary IOL implant, LASIK, phakic IOL, glaucoma
- **Bio summary (rewrite in our own words):** Highly experienced senior eye surgeon, internationally recognised surgeon and teacher, committed to community eye care.
- **Qualifications (MBBS, MS/DNB, fellowships, institutes):** in `src/data/profile.json`, with memberships, from the live site's About page. ⚠ VERIFY with the client (MBBS year missing).

## Stats (home "Why choose" + hero)
| Value | Label |
|---|---|
| 15+ | Years of clinical expertise |
| 45,000+ | Successful eye surgeries |
| 30,000+ | Cataract surgeries |
| 1,500+ | Corneal transplant procedures |
⚠ VERIFY that numbers are current.

## Clinics
| Clinic | Address | Schedule | Phone |
|---|---|---|---|
| **Manaktala Eye & Maternity Home** (primary) | 110 Arya Nagar, Sardhana Rd, Kanker Khera, Meerut Cantt, Meerut, UP 250001 | Mon/Wed/Fri 9:00–10:30 AM & 2:30–4:00 PM · Tue/Thu/Sat 10:00 AM–4:00 PM | 9456040399 · 0121-2631335 |
| **Drishti Eye Foundation** | 3rd Floor, near Bacha Park, Meerut | Mon/Wed/Fri 10:30 AM–2:00 PM | 9456040499 |
| **Swarn Jyoti Eye Hospital** | A 1/22, First Floor, Aliganj Square, Sector B, Aliganj, Lucknow | Once a month — call to confirm | 7311123465 |
| **Sri Sai Netralaya** | Tagore Town, 10 Number Boring, Sonauli Rd, Gorakhpur | Once a month — call to confirm | 7081231047 |

Confirmed: 9456040399 and 9456040499 are both correct; WhatsApp is 9456040399.

⚠ VERIFY: Confirm spelling "Tagore Town / 10 Number Boring" (live site shows "Tagor Town, 10 Number Boaring"). Get Google Maps links for each.

## Contact
- Email: drkaranbhatia.eye@gmail.com
- Socials: Instagram (reels exist) — ⚠ VERIFY handles/URLs for Instagram, Facebook, YouTube, X.

## Services
Slugs below are the new routes. ★ = featured on home (9). Titles, text and pictures follow the live site's "Services Offered".

| Slug | Title | Short description | Key treatments |
|---|---|---|---|
| `cataract-surgery` ★ | Cataract Surgery | Advanced premium cataract surgery (MICS, phacoemulsification, MSICS), with no injection. | MICS, phacoemulsification, MSICS, no-injection (topical anaesthesia) surgery, premium/toric IOLs, secondary & scleral-fixated IOL |
| `cornea-clinic` ★ | Cornea Clinic | Corneal transplantation (PK, DSEK, DMEK, DALK), infections, ulcers and other corneal diseases. | PK, DSEK, DMEK, DALK; corneal infections & ulcers |
| `keratoconus` ★ | Keratoconus Management | Collagen cross-linking, laser-based cross-linking (TCAT, TREK) and contact lenses. | Collagen cross-linking (C3R), laser-assisted cross-linking (TCAT, TREK), specialty contact lenses |
| `lasik-refractive` ★ | Contoura LASIK & Glass Removal | Spectacle-removal surgery and phakic IOL (ICL, IPCL). | Contoura LASIK, spectacle-removal surgery, phakic IOL (ICL, IPCL) |
| `diabetic-eye-care` ★ | Diabetic Retinopathy | Retina examination, OCT, fundus photography and intravitreal injections. | Retina exam, OCT, fundus photography, intravitreal injections |
| `glaucoma` ★ | Glaucoma Clinic | Diagnosis and long-term management of glaucoma. | ⚠ VERIFY treatments (live site card has copy-paste error) |
| `refraction` | Refraction & Eye Check-up | Accurate vision testing and spectacle prescriptions. | ⚠ VERIFY details |
| `dry-eye` ★ | Dry Eye Clinic | Complete evaluation and management of dry eye disorders. | ⚠ VERIFY |
| `oculoplasty` ★ | Oculoplasty | DCR, entropion management and punctal plugs. | DCR, entropion management, punctal plugs |
| `neuro-ophthalmology` ★ | Neuro Ophthalmology | Diagnosis and advanced treatment of optic nerve and brain-related vision disorders. | ⚠ VERIFY |

Detail pages need: overview, who needs it / symptoms, treatment options, what to expect (before/during/after), recovery, 4–6 FAQs. **Draft these as clearly-labelled drafts for the doctor to review — never publish unreviewed medical copy.**

## Awards
- Dr. Samir Kumar Ghosh Endowment ACOIN Oration Award — ACOIN West Bengal State Chapter, Calcutta Medical College, Kolkata, 15 May 2022, for community eye health care services for the people of Uttar Pradesh (read from the certificate)
- AIOS IJO Silver Award — for sclera-fixated IOL technique (MYX technique, Indian J Ophthalmol 2021;69(2):428–431), presented at AIOC 2022 (read from the stage screen)
- Film Festival Award, AIOC 2022 — the live site's "FIFA 2022" photo. The live awards page calls it Runner's Up Award (New Technique), Film Festival of AIOS, 4 June 2022, Jio Convention Centre, Mumbai. ⚠ VERIFY the wording
- ⚠ VERIFY any additional awards.

## Testimonials (live site — all 5★)
Priya Sharma (LASIK) · Simran Kaur (cataract) · Anjali Mehta (retina) · Vinita Singh (Aurolab Aurovue toric lens) · Archana Tomar (cornea transplant) · Vikram Singh (eye check-up)
⚠ VERIFY consent for each before re-publishing; full quotes (from the live home page) are in `src/data/testimonials.json`, photos in `public/images/patients/`.

## Videos
5 YouTube talks and 4 Instagram reels from the live site, in `src/data/videos.json`. ⚠ VERIFY the reels' titles, and whether any shows a patient. A sixth video (surgery footage) is unpublished until the client agrees.

## FAQs
In `src/data/faqs.json`. The appointment ones are published; the medical ones, lightly edited from the live page, are unpublished until the doctor approves them. If thin, draft starter FAQs (cataract recovery, LASIK eligibility, keratoconus in young people, appointment process, which clinic to visit) **for doctor review**.

## Gallery
Only award and conference photos so far. The live gallery's before/after pictures are of patients (some file names hold their names): don't reuse without written consent and a check of NMC rules.

## Known issues on live site (don't carry over)
- Oculoplasty & Neuro-ophthalmology menu items link to /refraction/
- Glaucoma card repeats LASIK text
- Footer social icons have no URLs

## Assets needed from client
- [ ] Hero portrait (high-res, ideally transparent background) + 2–3 candid clinic/OT photos
- [ ] Logo (or approve a wordmark)
- [ ] Full CV / qualifications
- [ ] Clinic photos (each clinic)
- [ ] Google Maps links, social URLs
- [ ] Testimonial consents
- [ ] Approval of privacy policy & disclaimer text