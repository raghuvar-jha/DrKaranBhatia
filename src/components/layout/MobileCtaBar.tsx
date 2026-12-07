"use client";

import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { BOOK_HREF, bookHref, CONTACT } from "@/lib/constants";
import { cn, telHref, whatsappHref } from "@/lib/utils";

/**
 * Fixed Call / WhatsApp / Book bar below `md`. A page with its own CTAs up top
 * marks them with `data-hero-cta`, and the bar waits until they have scrolled
 * off the top. On other pages it is always there.
 */
export function MobileCtaBar() {
  const pathname = usePathname();
  // Booking from a service's page selects that service.
  const service = /^\/services\/([^/]+)/.exec(pathname)?.[1];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(isPastHeroCtas());
    // Also check on arrival, since navigating doesn't always fire a scroll event.
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return (
    <div
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-float transition-transform duration-300 ease-out motion-reduce:transition-none md:hidden",
        !visible && "invisible translate-y-full",
      )}
    >
      <div className="grid grid-cols-3 gap-2">
        <Button
          variant="outline"
          size="sm"
          icon={Phone}
          href={telHref(CONTACT.phone)}
          className="gap-1.5 px-1 text-sm"
        >
          Call
        </Button>
        <Button
          variant="outline"
          size="sm"
          icon={MessageCircle}
          href={whatsappHref(CONTACT.whatsapp)}
          className="gap-1.5 px-1 text-sm [&>svg]:text-whatsapp"
        >
          WhatsApp
        </Button>
        <Button
          size="sm"
          icon={CalendarCheck}
          href={service ? bookHref(service) : BOOK_HREF}
          className="gap-1.5 px-1 text-sm shadow-none"
        >
          Book
        </Button>
      </div>
    </div>
  );
}

function isPastHeroCtas() {
  // Next keeps previous pages in the DOM, hidden, so ignore CTAs with no box.
  const ctas = [...document.querySelectorAll("[data-hero-cta]")].filter(
    (element) => element.getClientRects().length > 0,
  );
  const headerHeight = 64;
  return ctas.every(
    (element) => element.getBoundingClientRect().bottom <= headerHeight,
  );
}
