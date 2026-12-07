import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { IconTile } from "@/components/ui/IconTile";
import { BOOK_HREF, CONTACT } from "@/lib/constants";
import { telHref, whatsappHref } from "@/lib/utils";

export function CtaBand({ bookHref = BOOK_HREF }: { bookHref?: string }) {
  return (
    <section aria-labelledby="cta-title" className="pb-14 lg:pb-[88px]">
      <Container>
        <Reveal className="relative isolate flex flex-col gap-6 overflow-hidden rounded-2xl bg-band px-5 py-8 text-white before:absolute before:-top-40 before:right-0 before:-z-10 before:size-[420px] before:rounded-full before:bg-radial before:from-white/20 before:to-transparent before:to-70% md:px-8 xl:flex-row xl:items-center xl:justify-between xl:gap-10 xl:px-12 xl:py-11">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:gap-[26px]">
            <IconTile icon={CalendarCheck} tone="glass" size="xl" />
            <div>
              <h2
                id="cta-title"
                className="text-[1.625rem] leading-tight text-white lg:text-[1.75rem]"
              >
                Book your eye check-up today
              </h2>
              <p className="mt-2 text-white/90">
                Call, WhatsApp or request online, and our team will confirm your
                visit.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Button variant="white" icon={CalendarCheck} href={bookHref}>
              Book Appointment
            </Button>
            <Button variant="glass" icon={Phone} href={telHref(CONTACT.phone)}>
              {CONTACT.phone}
            </Button>
            <Button
              variant="glass"
              icon={MessageCircle}
              href={whatsappHref(CONTACT.whatsapp)}
            >
              WhatsApp
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
