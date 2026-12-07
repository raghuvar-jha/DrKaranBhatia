"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BOOK_HREF } from "@/lib/constants";
import type { AppointmentFormProps } from "./booking";
import { BookingSkeleton } from "./BookingSkeleton";
import { useLazyForm } from "./use-lazy-form";

const loadForm = () =>
  import("./AppointmentForm").then(({ AppointmentForm }) => AppointmentForm);

/** Starts the download early, e.g. as a finger goes down on a Book button. */
export const preloadForm = () => void loadForm().catch(() => {});

/** Loads as it's about to come into view. */
export function LazyAppointmentForm(props: AppointmentFormProps) {
  const { ref, Form, failed } = useLazyForm(loadForm);

  return (
    <div ref={ref}>
      {Form ? (
        <Form {...props} />
      ) : failed ? (
        // A real page load, which also retries the download. In a new tab, so that
        // the sheet doesn't catch it.
        <Button
          href={BOOK_HREF}
          target="_blank"
          trailingIcon={ArrowRight}
          className="w-full"
        >
          Open the booking form
        </Button>
      ) : (
        <BookingSkeleton variant={props.variant} />
      )}
    </div>
  );
}
