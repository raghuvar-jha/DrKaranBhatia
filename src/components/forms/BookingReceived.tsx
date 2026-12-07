"use client";

import { CircleCheck, Phone } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { telHref } from "@/lib/utils";
import { maskPhone } from "./booking-dates";

type BookingReceivedProps = {
  phone: string;
  /** Number to call. */
  call: string;
  onDone?: () => void;
};

/** It's only a request: never say that the appointment is confirmed. */
export function BookingReceived({ phone, call, onDone }: BookingReceivedProps) {
  const ref = useRef<HTMLDivElement>(null);

  // The button that had focus is gone, and the form was taller than this.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="flex flex-col items-center py-6 text-center outline-none"
    >
      <CircleCheck aria-hidden className="size-14 text-primary-500" />
      <h3 className="mt-4 text-h3">Request received</h3>
      <p className="mt-2 max-w-xs text-muted">
        Our team will call you on{" "}
        <span className="font-semibold text-navy-900">{maskPhone(phone)}</span>{" "}
        within working hours to confirm.
      </p>
      <div className="mt-6 flex w-full max-w-xs flex-col gap-3">
        <Button icon={Phone} href={telHref(call)}>
          Call now
        </Button>
        {onDone && (
          <Button variant="outline" onClick={onDone}>
            Done
          </Button>
        )}
      </div>
    </div>
  );
}
