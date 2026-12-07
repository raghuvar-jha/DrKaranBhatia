import { FileClock } from "lucide-react";
import { CONTACT } from "@/lib/constants";
import { telHref } from "@/lib/utils";

/** Where the client's content is still to come. Worded for visitors to see. */
export function ContentPlaceholder({ what }: { what: string }) {
  return (
    <div className="flex gap-3 rounded-lg border border-dashed border-primary-200 bg-primary-50/60 p-4 text-small text-muted lg:p-5">
      <FileClock aria-hidden className="size-5 shrink-0 text-primary-500" />
      <p>
        {what} will be added here soon. Until then, please ask us on{" "}
        <a
          href={telHref(CONTACT.phone)}
          className="font-semibold whitespace-nowrap text-primary-700 underline"
        >
          {CONTACT.phone}
        </a>
        .
      </p>
    </div>
  );
}
