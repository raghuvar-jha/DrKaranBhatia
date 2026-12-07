import { Mail, MapPin, Phone } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import {
  CONTACT,
  FOOTER_COLUMNS,
  LEGAL_LINKS,
  SITE,
  SOCIALS,
  type SocialPlatform,
} from "@/lib/constants";
import { telHref } from "@/lib/utils";
import { FooterColumn } from "./FooterColumn";
import { Logo } from "./Logo";
import { SocialIcon } from "./SocialIcons";

const socialNames: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
};

const contactLink =
  "flex min-h-12 items-center whitespace-nowrap hover:text-white lg:min-h-0";
const contactIcon = "mt-0.5 size-4 shrink-0 text-primary-400";

export function Footer() {
  const socials = (Object.keys(SOCIALS) as SocialPlatform[]).filter(
    (platform) => SOCIALS[platform],
  );

  return (
    // The extra bottom padding keeps the MobileCtaBar from covering the last row.
    <footer className="bg-navy-900 pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-sm text-white/70 md:pb-0">
      <Container className="pt-12 pb-8 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-10 md:pb-14 lg:grid-cols-[265fr_187fr_187fr_240fr_241fr] lg:gap-x-6 lg:pt-16 xl:gap-x-10">
        <div className="mb-6 md:col-span-3 md:mb-0 lg:col-span-1">
          <Logo tone="dark" />
          <p className="mt-4 max-w-[270px] leading-[1.6] md:max-w-sm">
            {SITE.blurb}
          </p>
          {socials.length > 0 && (
            <ul className="mt-5 flex gap-2.5">
              {socials.map((platform) => (
                <li key={platform}>
                  <a
                    href={SOCIALS[platform]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${socialNames[platform]} (opens in a new tab)`}
                    className="flex size-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 lg:size-9"
                  >
                    <SocialIcon platform={platform} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <FooterColumn key={column.title} {...column} />
        ))}

        <div className="pt-6 md:col-span-3 md:pt-0 lg:col-span-1">
          <h2 className="text-[15.5px] leading-6 font-bold tracking-normal text-white">
            Contact
          </h2>
          <ul className="mt-3 leading-5 lg:space-y-3.5">
            <li className="flex gap-2.5 pb-2 lg:pb-0">
              <MapPin aria-hidden className={contactIcon} />
              <address className="not-italic">{CONTACT.address}</address>
            </li>
            <li className="flex items-center gap-2.5 lg:items-start">
              <Phone aria-hidden className={contactIcon} />
              <span className="flex flex-wrap gap-x-5 lg:gap-y-1">
                <a href={telHref(CONTACT.phone)} className={contactLink}>
                  {CONTACT.phone}
                </a>
                <a href={telHref(CONTACT.landline)} className={contactLink}>
                  {CONTACT.landline}
                </a>
              </span>
            </li>
            <li className="flex items-center gap-2.5 lg:items-start">
              <Mail aria-hidden className={contactIcon} />
              <a href={`mailto:${CONTACT.email}`} className={contactLink}>
                {CONTACT.email}
              </a>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-x-6 py-3 text-[13px] md:min-h-[60px] md:flex-row">
          <p>
            © <CurrentYear /> {SITE.name}. All rights reserved.
          </p>
          <ul className="flex items-center">
            {LEGAL_LINKS.map((link, index) => (
              <li key={link.href} className="flex items-center">
                {index > 0 && (
                  <span aria-hidden className="px-2.5">
                    ·
                  </span>
                )}
                <Link
                  href={link.href}
                  className="flex min-h-12 items-center hover:text-white lg:min-h-0"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  );
}

/** Cached, because prerendered pages can't read the clock directly. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");

  return new Date().getFullYear();
}
