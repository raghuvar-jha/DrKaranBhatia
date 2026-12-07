import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/LegalPage";
import { CONTACT, SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE.name}'s website collects and uses personal information.`,
  alternates: { canonical: "/privacy-policy" },
  robots: { index: false },
};

// TODO(content): the client has to approve this, and supply what's in [brackets].
const sections = [
  {
    title: "What we collect",
    text: `We only collect what you give us in a form:

- **Appointment requests:** your name, mobile number, chosen clinic and preferred date and, if you give them, your email address, the treatment you're interested in, a preferred time and a message.
- **Feedback:** your name and message and, if you give them, a rating, your mobile number and your email address.

We also note which form you used and, if you came from an advertisement, which one. Please don't send medical reports or other sensitive details through the website.`,
  },
  {
    title: "Why we collect it",
    text: `To call you back about your appointment, to prepare for your visit, and to read and respond to your feedback. We ask for your consent on each form. We don't sell your information or use it for advertising.`,
  },
  {
    title: "Who can see it",
    text: `Our clinic staff, and the companies that run this website for us: its hosting, database and email services. They may store it on servers outside India. We may also share it where the law requires.`,
  },
  {
    title: "How long we keep it",
    text: `**[Retention period to be confirmed by the clinic.]** You can ask us to delete your information sooner. Medical records made at a clinic visit are kept separately, as the law requires.`,
  },
  {
    title: "Your rights",
    text: `Under India's Digital Personal Data Protection Act, 2023, you can ask to see, correct or delete the information we hold about you, and withdraw your consent at any time. Email ${CONTACT.email} or call ${CONTACT.phone}.

Grievance contact: **[name to be confirmed by the clinic]**. If we don't resolve your concern, you can complain to the Data Protection Board of India.`,
  },
  {
    title: "Children",
    text: "If the patient is under 18, a parent or guardian should fill in the form.",
  },
  {
    title: "Cookies and other websites",
    text: `We may use Google Analytics, which sets cookies, to count visits and see which pages are useful. To prevent misuse of our forms, we briefly keep a scrambled version of your internet address.

Maps on our clinics page come from Google, and videos from YouTube or Instagram load when you press play. These companies, and WhatsApp if you message us there, have their own privacy policies.`,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      label="Privacy Policy"
      href="/privacy-policy"
      intro="What this website collects about you, why, and what you can ask us to do with it."
      sections={sections}
    />
  );
}
