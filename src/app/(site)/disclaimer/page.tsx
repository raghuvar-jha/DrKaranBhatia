import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/LegalPage";
import { CONTACT, SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: `Terms for using the information on ${SITE.name}'s website.`,
  alternates: { canonical: "/disclaimer" },
  robots: { index: false },
};

// TODO(content): the client has to approve this.
const sections = [
  {
    title: "Not medical advice",
    text: "The information on this website is general. It doesn't replace an examination or advice from an eye doctor, and using this website doesn't make you our patient. Don't delay seeing a doctor, or stop a treatment, because of something you read here.",
  },
  {
    title: "Emergencies",
    text: "Please don't use the forms on this website for an emergency. If you have sudden loss of vision, an eye injury or severe eye pain, go to the nearest hospital straight away.",
  },
  {
    title: "Results vary",
    text: "Every eye is different. We can't promise the outcome of any treatment, and all surgery carries risks, which your doctor will explain. Patient stories are personal experiences and don't predict your result.",
  },
  {
    title: "Appointments",
    text: `Sending a form is a request. Your appointment is confirmed only when our team contacts you. Clinic timings can change, so please call ${CONTACT.phone} before travelling.`,
  },
  {
    title: "Other websites",
    text: "We link to other websites, such as Google Maps, YouTube and Instagram. We aren't responsible for what they contain.",
  },
];

export default function DisclaimerPage() {
  return (
    <LegalPage
      label="Disclaimer"
      href="/disclaimer"
      intro="Please read this before relying on anything on this website."
      sections={sections}
    />
  );
}
