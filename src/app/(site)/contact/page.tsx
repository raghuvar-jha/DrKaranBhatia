import {
  Mail,
  MessageCircle,
  Phone,
  PhoneCall,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { LazyAppointmentForm } from "@/components/forms/LazyAppointmentForm";
import { ClinicsSection } from "@/components/sections/ClinicsSection";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { IconTile } from "@/components/ui/IconTile";
import { TextLink } from "@/components/ui/TextLink";
import { CONTACT, SITE } from "@/lib/constants";
import { getBookingOptions } from "@/lib/queries";
import { telHref, whatsappHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Call, WhatsApp or email ${SITE.name}'s clinics in Meerut, Lucknow and Gorakhpur, or request an appointment.`,
  alternates: { canonical: "/contact" },
};

const ways: { icon: LucideIcon; label: string; text: string; href: string }[] =
  [
    {
      icon: Phone,
      label: "Call",
      text: CONTACT.phone,
      href: telHref(CONTACT.phone),
    },
    {
      icon: PhoneCall,
      label: "Landline",
      text: CONTACT.landline,
      href: telHref(CONTACT.landline),
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      text: CONTACT.whatsapp,
      href: whatsappHref(CONTACT.whatsapp),
    },
    {
      icon: Mail,
      label: "Email",
      text: CONTACT.email,
      href: `mailto:${CONTACT.email}`,
    },
  ];

export default async function ContactPage() {
  const options = await getBookingOptions();

  return (
    <>
      <PageHero
        label="Contact"
        href="/contact"
        eyebrow="Get in touch"
        icon={Phone}
        title="Contact Us"
        lead="Call or message us, or send a request and our team will call you."
      />
      <Section aria-label="Ways to reach us">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-14">
          <div>
            <h2>Reach us directly</h2>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {ways.map(({ icon, label, text, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="flex min-h-[72px] items-center gap-4 rounded-lg border border-line bg-white p-4 shadow-card hover:border-primary-500"
                  >
                    <IconTile icon={icon} />
                    <span className="min-w-0">
                      <span className="block text-small text-muted">
                        {label}
                      </span>
                      <span className="block font-semibold wrap-anywhere text-navy-900">
                        {text}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <TextLink href="/faqs#feedback" className="mt-3 lg:mt-5">
              Been to see us? Give feedback
            </TextLink>
          </div>
          <div>
            <h2>Request an appointment</h2>
            <div className="relative mt-5 rounded-xl border border-line bg-white p-5 shadow-float md:p-8">
              <LazyAppointmentForm variant="contact" options={options} />
            </div>
          </div>
        </div>
      </Section>
      <ClinicsSection />
    </>
  );
}
