import { CalendarCheck, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { BOOK_HREF, CONTACT } from "@/lib/constants";
import { telHref } from "@/lib/utils";
import { DesktopNav } from "./DesktopNav";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { StickyHeader } from "./StickyHeader";

/**
 * The full nav needs about 1200px, so it starts at `xl`. Tablets get the mobile
 * bar plus a Book button.
 */
export function Header() {
  return (
    <StickyHeader>
      <Container className="flex h-16 items-center justify-between gap-3 xl:h-20 xl:gap-6">
        <Logo className="shrink-0" />
        <DesktopNav className="hidden xl:ml-auto xl:block" />
        <div className="flex items-center gap-1 md:gap-2">
          <Button
            href={BOOK_HREF}
            icon={CalendarCheck}
            className="hidden md:inline-flex xl:ml-4"
          >
            Book Appointment
          </Button>
          <a
            href={telHref(CONTACT.phone)}
            aria-label={`Call ${CONTACT.phone}`}
            className="flex size-12 items-center justify-center rounded-md bg-primary-50 text-primary-600 hover:bg-primary-100 xl:hidden"
          >
            <Phone aria-hidden className="size-5" />
          </a>
          <MobileNav />
        </div>
      </Container>
    </StickyHeader>
  );
}
