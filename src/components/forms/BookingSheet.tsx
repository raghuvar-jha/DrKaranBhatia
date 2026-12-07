"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BOOK_HREF } from "@/lib/constants";
import type { BookingOptions } from "@/lib/queries";
import { LazyAppointmentForm, preloadForm } from "./LazyAppointmentForm";

/**
 * Opens the form in a bottom sheet, below `md`, when any link to the booking page
 * is tapped. They stay ordinary links, so they work before this has loaded too.
 */
export function BookingSheet({ options }: { options: BookingOptions }) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // `visit` changes to start over with an empty form.
  const [form, setForm] = useState<{
    visit: number;
    clinic?: string;
    service?: string;
  }>();

  useEffect(() => {
    if (pathname === BOOK_HREF) return;
    const mobile = window.matchMedia("(width < 48rem)");

    function bookingLink({ target }: Event) {
      const link = target instanceof Element && target.closest("a");
      if (!link || !mobile.matches || link.target === "_blank") return null;
      const url = new URL(link.href, window.location.href);
      const isBooking =
        url.origin === window.location.origin && url.pathname === BOOK_HREF;
      return isBooking ? url : null;
    }

    function onClick(event: MouseEvent) {
      const isPlain =
        event.button === 0 &&
        !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
      const url = isPlain && bookingLink(event);
      if (!url) return;
      event.preventDefault(); // which next/link respects
      const clinic = url.searchParams.get("clinic") ?? undefined;
      const service = url.searchParams.get("service") ?? undefined;
      // Keep what's been typed, unless this link asks for something else.
      setForm((current) =>
        current &&
        (!clinic || clinic === current.clinic) &&
        (!service || service === current.service)
          ? current
          : { visit: (current?.visit ?? 0) + 1, clinic, service },
      );
      dialogRef.current?.showModal();
    }

    function onPointerDown(event: PointerEvent) {
      if (bookingLink(event)) preloadForm();
    }

    function onResize() {
      if (!mobile.matches) dialogRef.current?.close();
    }

    // Capturing, so as to get there before next/link.
    window.addEventListener("click", onClick, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    mobile.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
      mobile.removeEventListener("change", onResize);
    };
  }, [pathname]);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sheet-title"
      onClick={(event) => event.target === event.currentTarget && close()}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[92dvh] w-full max-w-full translate-y-full flex-col rounded-t-2xl bg-white transition-[translate,display,overlay] transition-discrete duration-300 ease-out backdrop:bg-navy-900/40 open:flex open:translate-y-0 motion-reduce:transition-none starting:open:translate-y-full"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5">
        <div>
          <h2 id="sheet-title" className="text-[20px] leading-tight">
            Book an Appointment
          </h2>
          <p className="text-small text-muted">
            Our team will call to confirm.
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="flex size-12 shrink-0 items-center justify-center rounded-md text-navy-900 hover:bg-primary-50"
        >
          <X aria-hidden className="size-6" />
        </button>
      </div>
      <div className="relative min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {form && (
          <LazyAppointmentForm
            key={form.visit}
            variant="sheet"
            options={options}
            clinic={form.clinic}
            service={form.service}
            onDone={() => {
              close();
              setForm(undefined);
            }}
          />
        )}
      </div>
    </dialog>
  );
}
