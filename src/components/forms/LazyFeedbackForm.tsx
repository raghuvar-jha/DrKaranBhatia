"use client";

import { CONTACT } from "@/lib/constants";
import { telHref } from "@/lib/utils";
import { useLazyForm } from "./use-lazy-form";

const loadForm = () =>
  import("./FeedbackForm").then(({ FeedbackForm }) => FeedbackForm);

/** Loads as it's about to come into view. */
export function LazyFeedbackForm() {
  const { ref, Form, failed } = useLazyForm(loadForm);

  return (
    <div ref={ref} className="min-h-[640px]">
      {Form ? (
        <Form />
      ) : failed ? (
        <p>
          The form couldn&apos;t load. Please try again later, or call{" "}
          <a
            href={telHref(CONTACT.phone)}
            className="font-semibold text-primary-700 underline"
          >
            {CONTACT.phone}
          </a>
          .
        </p>
      ) : null}
    </div>
  );
}
