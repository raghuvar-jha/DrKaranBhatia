"use client";

import { NotebookPen, X } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { changeNotes } from "@/app/admin/(panel)/appointments/actions";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import type { AdminAppointment } from "@/lib/admin/appointments";
import { formatDay, formatMoment } from "@/lib/admin/format";
import { NOTES_MAX } from "@/lib/admin/validators";

/** Everything about a request. From the right, or from the bottom on phones. */
export function NotesDrawer({
  appointment,
}: {
  appointment: AdminAppointment;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Null until it's edited. What's typed is kept if the drawer is closed.
  const [draft, setDraft] = useState<string | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const { id, name, notes } = appointment;
  const isUnsaved = draft !== null && draft !== notes;
  const close = () => dialogRef.current?.close();

  function save() {
    setError("");
    startTransition(async () => {
      try {
        const result = await changeNotes({ id, notes: draft ?? notes });
        if (!result.ok) return setError(result.message);
        setDraft(null);
        close();
      } catch {
        setError("That wasn't saved. Please try again.");
      }
    });
  }

  const details = [
    ["Phone", appointment.phone],
    ["Email", appointment.email],
    ["Clinic", appointment.clinic],
    ["Treatment", appointment.service],
    [
      "Preferred visit",
      `${formatDay(appointment.preferredDate)}, ${appointment.preferredSlot ?? "any time"}`,
    ],
    ["Message", appointment.message],
    ["Received", formatMoment(appointment.createdAt)],
    ["Form", appointment.source],
    ["Campaign", appointment.campaign],
  ].filter(([, value]) => value);

  return (
    <>
      <Button
        size="sm"
        variant="outline"
        icon={NotebookPen}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          dialogRef.current?.showModal();
        }}
        className="max-lg:w-full"
      >
        {isUnsaved ? "Unsaved notes" : notes ? "View notes" : "Add notes"}
        <span className="sr-only"> for {name}</span>
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(event) => event.target === event.currentTarget && close()}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[92dvh] w-full max-w-full flex-col rounded-t-2xl bg-white backdrop:bg-navy-900/40 open:flex md:inset-y-0 md:right-0 md:left-auto md:h-dvh md:max-h-none md:w-[26rem] md:rounded-none"
      >
        {isOpen && (
          <>
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5">
              <h2 id={titleId} className="min-w-0 truncate text-[1.25rem]">
                {name}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={close}
                className="flex size-12 shrink-0 items-center justify-center rounded-md text-navy-900 hover:bg-primary-50"
              >
                <X aria-hidden className="size-6" />
              </button>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <dl className="mb-5 space-y-2.5">
                {details.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[7rem_1fr] gap-2">
                    <dt className="text-small text-muted">{label}</dt>
                    <dd className="min-w-0 wrap-anywhere whitespace-pre-line">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <Textarea
                label="Staff notes"
                rows={6}
                maxLength={NOTES_MAX}
                value={draft ?? notes}
                onChange={(event) => setDraft(event.target.value)}
                error={error || undefined}
              />
              <Button
                className="mt-4 w-full"
                disabled={isPending || !isUnsaved}
                onClick={save}
              >
                {isPending ? "Saving…" : "Save notes"}
              </Button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
