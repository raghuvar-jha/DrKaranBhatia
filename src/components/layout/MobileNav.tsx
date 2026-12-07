"use client";

import { CalendarCheck, ChevronDown, Menu, Phone, X } from "lucide-react";
import { useEffect, useRef, type MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { BOOK_HREF, CLINICS, NAV_ITEMS } from "@/lib/constants";
import { telHref } from "@/lib/utils";
import { Logo } from "./Logo";
import { NavLink } from "./NavLink";

const rowClasses =
  "flex min-h-13 w-full items-center text-[17px] font-medium text-navy-900 aria-[current]:text-primary-600";

/**
 * Hamburger and drawer. A modal <dialog> gives us the focus trap, Esc to close,
 * an inert page behind it and focus returning to the hamburger.
 */
export function MobileNav() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Don't leave the drawer covering the desktop layout, e.g. after rotating.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 80rem)");
    const onChange = () => desktop.matches && dialogRef.current?.close();
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  // Close after following any link, or when the backdrop is clicked.
  function onDialogClick(event: MouseEvent<HTMLDialogElement>) {
    const target = event.target as Element;
    if (target === event.currentTarget || target.closest("a")) {
      event.currentTarget.close();
    }
  }

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="flex size-12 items-center justify-center rounded-md text-navy-900 hover:bg-primary-50"
      >
        <Menu aria-hidden className="size-6" />
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClick={onDialogClick}
        className="fixed inset-y-0 right-0 left-auto h-dvh max-h-none w-full max-w-full translate-x-full flex-col bg-white transition-[translate,display,overlay] transition-discrete duration-300 ease-out backdrop:bg-navy-900/40 open:flex open:translate-x-0 motion-reduce:transition-none sm:max-w-[400px] sm:shadow-float starting:open:translate-x-full"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pr-3 pl-5">
          <Logo />
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => dialogRef.current?.close()}
            className="flex size-12 items-center justify-center rounded-md text-navy-900 hover:bg-primary-50"
          >
            <X aria-hidden className="size-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-2 pb-6">
          <nav aria-label="Mobile">
            <ul className="divide-y divide-line">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  {item.children ? (
                    <details className="group">
                      <summary
                        className={`${rowClasses} cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden`}
                      >
                        {item.label}
                        <ChevronDown
                          aria-hidden
                          className="size-5 text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none"
                        />
                      </summary>
                      <ul className="mb-3 ml-1 border-l-2 border-primary-100 pl-4">
                        {item.children.map((link) => (
                          <li key={link.label}>
                            <NavLink
                              href={link.href}
                              className="flex min-h-12 items-center text-ink aria-[current=page]:text-primary-600"
                            >
                              {link.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    <NavLink href={item.href} className={rowClasses}>
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <h2 className="mt-6 mb-3 font-sans text-xs font-bold tracking-[0.06em] text-primary-600 uppercase">
            Call a clinic
          </h2>
          <ul className="space-y-2">
            {CLINICS.map((clinic) => (
              <li key={clinic.slug}>
                <a
                  href={telHref(clinic.phone)}
                  className="flex min-h-14 items-center gap-3 rounded-md border border-line px-3.5 py-2 hover:border-primary-200 hover:bg-primary-50"
                >
                  <Phone
                    aria-hidden
                    className="size-[18px] shrink-0 text-primary-500"
                  />
                  <span className="min-w-0">
                    <span className="block text-small text-muted">
                      {clinic.city} · {clinic.shortName}
                    </span>
                    <span className="block font-semibold text-navy-900">
                      {clinic.phone}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="shrink-0 border-t border-line px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button href={BOOK_HREF} icon={CalendarCheck} className="w-full">
            Book Appointment
          </Button>
        </div>
      </dialog>
    </div>
  );
}
