"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Mail, Phone, Send, Star, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type BaseSyntheticEvent } from "react";
import { useForm, useWatch, type DefaultValues } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { CONTACT } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  feedbackSchema,
  HONEYPOT,
  type FeedbackFormValues,
  type FeedbackInput,
} from "@/lib/validators";
import { Honeypot } from "./Honeypot";

const resolver = zodResolver(feedbackSchema);
const FAILED = `Something went wrong. Please call ${CONTACT.phone}.`;

export function FeedbackForm() {
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues, unknown, FeedbackInput>({
    resolver,
    mode: "onTouched",
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      rating: "",
      message: "",
      consent: false,
    } as unknown as DefaultValues<FeedbackFormValues>,
  });
  const rating = Number(useWatch({ control, name: "rating" }) ?? 0);
  const [failure, setFailure] = useState("");
  const [isSent, setSent] = useState(false);

  async function submit(values: FeedbackInput, event?: BaseSyntheticEvent) {
    setFailure("");
    const form = event?.target as HTMLFormElement;
    const trap = form.elements.namedItem(HONEYPOT) as HTMLInputElement;

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, [HONEYPOT]: trap.value }),
      });
      if (response.ok) {
        setSent(true);
        return;
      }
      const result: { errors?: Record<string, string>; message?: string } =
        await response.json();
      const fields = Object.entries(result.errors ?? {}).filter(
        ([field]) => field in values,
      );
      for (const [field, message] of fields) {
        setError(field as keyof FeedbackFormValues, { message });
      }
      if (fields.length === 0) setFailure(result.message ?? FAILED);
    } catch {
      setFailure(
        `We couldn't send your feedback. Check your connection, or call ${CONTACT.phone}.`,
      );
    }
  }

  if (isSent) return <Sent />;

  return (
    <form
      // POST, so that sending it before the script loads can't put personal
      // details in the address bar.
      method="post"
      action="/api/feedback"
      noValidate
      onSubmit={handleSubmit(submit)}
      className="grid gap-4 sm:grid-cols-2"
    >
      <fieldset className="sm:col-span-2">
        <legend className="text-small font-medium text-navy-900">
          Rating (optional)
        </legend>
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              key={value}
              className="flex size-12 cursor-pointer items-center justify-center rounded-md has-focus-visible:outline-2 has-focus-visible:outline-primary-600"
            >
              <input
                {...register("rating")}
                type="radio"
                value={String(value)}
                className="sr-only"
              />
              <span className="sr-only">
                {value} {value === 1 ? "star" : "stars"}
              </span>
              <Star
                aria-hidden
                className={cn(
                  "size-7",
                  value <= rating
                    ? "fill-current text-star"
                    : "text-placeholder",
                )}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <Textarea
        {...register("message")}
        className="sm:col-span-2"
        label="Your feedback"
        maxLength={1000}
        required
        error={errors.message?.message}
      />
      <Input
        {...register("name")}
        className="sm:col-span-2"
        label="Full name"
        icon={User}
        autoComplete="name"
        required
        error={errors.name?.message}
      />
      <Input
        {...register("phone")}
        label="Mobile number (optional)"
        icon={Phone}
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        error={errors.phone?.message}
      />
      <Input
        {...register("email")}
        label="Email (optional)"
        icon={Mail}
        type="email"
        inputMode="email"
        autoComplete="email"
        error={errors.email?.message}
      />
      <Honeypot />
      <Checkbox
        {...register("consent")}
        className="sm:col-span-2"
        required
        error={errors.consent?.message}
        label={
          <>
            I agree to my feedback being stored and to being contacted about it,
            as described in the{" "}
            <Link
              href="/privacy-policy"
              target="_blank"
              className="text-primary-600 underline"
            >
              Privacy Policy
            </Link>
            .
          </>
        }
      />
      {failure && (
        <p role="alert" className="text-small text-danger sm:col-span-2">
          {failure}
        </p>
      )}
      <Button
        type="submit"
        icon={Send}
        disabled={isSubmitting}
        className="sm:col-span-2"
      >
        {isSubmitting ? "Sending…" : "Send Feedback"}
      </Button>
    </form>
  );
}

function Sent() {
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
      <h3 className="mt-4">Thank you</h3>
      <p className="mt-2 text-muted">Our team has received your feedback.</p>
    </div>
  );
}
