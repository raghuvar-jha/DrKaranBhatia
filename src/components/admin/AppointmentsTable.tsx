import { MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";
import type { AdminAppointment } from "@/lib/admin/appointments";
import { formatDay, formatMoment } from "@/lib/admin/format";
import { cn, telHref, whatsappHref } from "@/lib/utils";
import { NotesDrawer } from "./NotesDrawer";
import { StatusSelect } from "./StatusSelect";

const columns = [
  "Patient",
  "Preferred visit",
  "Clinic and treatment",
  "Received",
  "Status",
  "Details",
];

/**
 * A table from `lg` up, cards below. It's the same table: the roles are spelled
 * out because browsers forget them when the display changes.
 */
export function AppointmentsTable({
  appointments,
}: {
  appointments: AdminAppointment[];
}) {
  return (
    <table
      role="table"
      aria-label="Appointment requests"
      className="block w-full border-collapse text-left lg:table lg:overflow-hidden lg:rounded-lg lg:bg-white lg:shadow-card"
    >
      <thead
        role="rowgroup"
        className="sr-only lg:not-sr-only lg:table-header-group"
      >
        <tr role="row" className="border-b border-line">
          {columns.map((column) => (
            <th
              key={column}
              role="columnheader"
              scope="col"
              className="px-4 py-3 text-small font-semibold text-muted"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block space-y-3 lg:table-row-group">
        {appointments.map((row) => (
          <tr
            key={row.id}
            role="row"
            className={cn(
              "block rounded-lg border border-line bg-white p-4 shadow-card lg:table-row lg:rounded-none lg:border-0 lg:border-b lg:shadow-none",
              row.status === "new" && "border-l-4 border-l-primary-500",
            )}
          >
            <Cell>
              <p className="font-semibold break-words text-navy-900">
                {row.name}
                {row.age !== undefined && (
                  <span className="font-normal text-muted">, {row.age}</span>
                )}
              </p>
              <div className="flex items-center gap-1">
                <a
                  href={telHref(row.phone)}
                  className="flex min-h-12 items-center gap-2 pr-3 font-semibold whitespace-nowrap text-primary-700 hover:underline lg:min-h-9"
                >
                  <Phone aria-hidden className="size-4" />
                  <span className="sr-only">Call {row.name}: </span>
                  {row.phone}
                </a>
                <a
                  href={whatsappHref(row.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp ${row.name} (opens in a new tab)`}
                  className="flex size-12 items-center justify-center rounded-md hover:bg-primary-50 lg:size-9"
                >
                  <MessageCircle aria-hidden className="size-5 text-whatsapp" />
                </a>
              </div>
            </Cell>
            <Cell label="Visit">
              <span className="lg:block">{formatDay(row.preferredDate)}</span>
              <span className="text-muted capitalize max-lg:before:content-['_·_'] lg:block lg:text-small">
                {row.preferredSlot ?? "any time"}
              </span>
            </Cell>
            <Cell label="For">
              <span className="block">{row.service}</span>
              <span className="block text-small text-muted">{row.clinic}</span>
            </Cell>
            <Cell label="Received">
              <span className="lg:whitespace-nowrap">
                {formatMoment(row.createdAt)}
              </span>
            </Cell>
            <Cell className="max-lg:mt-3">
              <StatusSelect id={row.id} name={row.name} status={row.status} />
            </Cell>
            <Cell className="max-lg:mt-2">
              <NotesDrawer appointment={row} />
            </Cell>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Cell({
  label,
  className,
  children,
}: {
  /** Shown on cards, which have no column headings. */
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <td
      role="cell"
      className={cn(
        "block align-top lg:table-cell lg:px-4 lg:py-3",
        label && "max-lg:flex max-lg:gap-3 max-lg:py-1",
        className,
      )}
    >
      {label && (
        <span
          aria-hidden
          className="w-20 shrink-0 text-small text-muted lg:hidden"
        >
          {label}
        </span>
      )}
      {label ? <div className="min-w-0">{children}</div> : children}
    </td>
  );
}
