import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { CITIES, CLINICS, CONTACT } from "@/lib/constants";
import { telHref } from "@/lib/utils";

const item = "flex items-center gap-2 whitespace-nowrap";
const link = `${item} hover:text-primary-600`;
const icon = "size-4 shrink-0 text-primary-500";

/** Desktop only; scrolls away above the sticky header. */
export function TopBar() {
  return (
    <div className="hidden border-b border-line bg-white text-[13px] text-muted xl:block">
      <Container className="flex h-[42px] items-center gap-7">
        <span className={item}>
          <MapPin aria-hidden className={icon} />
          {CONTACT.shortAddress}
        </span>
        <a href={telHref(CONTACT.phone)} className={link}>
          <Phone aria-hidden className={icon} />
          {CONTACT.phone}
        </a>
        <a href={`mailto:${CONTACT.email}`} className={link}>
          <Mail aria-hidden className={icon} />
          {CONTACT.email}
        </a>
        <span className={`${item} ml-auto`}>
          <Building2 aria-hidden className={icon} />
          {[`${CLINICS.length} clinics`, ...CITIES].join(" · ")}
        </span>
      </Container>
    </div>
  );
}
