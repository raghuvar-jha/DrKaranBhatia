"use client";

import { useOptimistic, useState, useTransition } from "react";
import { changeStatus } from "@/app/admin/(panel)/appointments/actions";
import { STATUS_LABELS, type Status } from "@/lib/admin/format";
import { cn } from "@/lib/utils";

const tones: Record<Status, string> = {
  new: "border-primary-500 bg-primary-50 text-primary-700",
  contacted: "border-award/50 bg-award-bg text-navy-900",
  confirmed: "border-primary-700 bg-primary-700 text-white",
  completed: "border-line bg-canvas text-ink",
  cancelled: "border-line bg-white text-muted",
  "no-show": "border-danger/40 bg-white text-danger",
};

type StatusSelectProps = { id: string; name: string; status: Status };

/** Saves as soon as it's changed. */
export function StatusSelect({ id, name, status }: StatusSelectProps) {
  const [shown, setShown] = useOptimistic(status);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function change(next: Status) {
    setError("");
    startTransition(async () => {
      setShown(next);
      const failed = "That wasn't saved. Please try again.";
      try {
        const result = await changeStatus({ id, status: next });
        if (!result.ok) setError(result.message);
      } catch {
        setError(failed);
      }
    });
  }

  return (
    <>
      <select
        aria-label={`Status of ${name}'s request`}
        value={shown}
        disabled={isPending}
        onChange={(event) => change(event.target.value as Status)}
        className={cn(
          "h-12 w-full rounded-sm border px-3 font-semibold *:bg-white *:text-ink lg:h-10 lg:w-36",
          tones[shown],
        )}
      >
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <p role="alert" className="mt-1 text-small text-danger empty:hidden">
        {error}
      </p>
    </>
  );
}
