import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AppointmentsTable } from "@/components/admin/AppointmentsTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { Button } from "@/components/ui/Button";
import {
  getClinicOptions,
  getSearch,
  listAppointments,
} from "@/lib/admin/appointments";
import { filterSchema, pageSchema } from "@/lib/admin/validators";

export const metadata: Metadata = { title: "Appointments" };

type Props = PageProps<"/admin/appointments">;

export default function AppointmentsPage({ searchParams }: Props) {
  return (
    <>
      <h1 className="text-[1.5rem] lg:text-[1.75rem]">Appointment requests</h1>
      <Suspense
        fallback={
          <div
            role="status"
            className="mt-5 h-96 animate-pulse rounded-lg bg-white motion-reduce:animate-none"
          >
            <span className="sr-only">Loading…</span>
          </div>
        }
      >
        <Appointments searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Appointments({ searchParams }: Pick<Props, "searchParams">) {
  const params = await searchParams;
  const filters = filterSchema.parse(params);
  const search = await getSearch();
  const [{ appointments, total, page, pages }, clinics] = await Promise.all([
    listAppointments(filters, search, pageSchema.parse(params.page)),
    getClinicOptions(),
  ]);

  const query = (extra: Record<string, string> = {}) => {
    const set = Object.entries({ ...filters, ...extra }).filter(
      (entry): entry is [string, string] => Boolean(entry[1]),
    );
    return set.length > 0 ? `?${new URLSearchParams(set)}` : "";
  };
  const pageHref = (number: number) =>
    `/admin/appointments${query({ page: number > 1 ? String(number) : "" })}`;
  const isFiltered = Boolean(search || query());

  return (
    <>
      <FilterForm
        // Start again when what's applied changes.
        key={`${query()} ${search}`}
        filters={filters}
        search={search}
        clinics={clinics}
        isFiltered={isFiltered}
      />
      <div className="mt-5 mb-3 flex items-center justify-between gap-4">
        <p role="status" className="text-small text-muted">
          {total} {total === 1 ? "request" : "requests"}
          {isFiltered && " found"}
        </p>
        {total > 0 && (
          <Button
            size="sm"
            variant="outline"
            icon={Download}
            href={`/api/admin/appointments/export${query()}`}
            download
          >
            Export CSV
          </Button>
        )}
      </div>

      {appointments.length > 0 ? (
        <AppointmentsTable appointments={appointments} />
      ) : (
        <p className="rounded-lg border border-line bg-white p-8 text-center text-muted">
          {isFiltered
            ? "Nothing matches. Try fewer filters."
            : "No requests yet. They'll appear here when patients send the form."}
        </p>
      )}

      {pages > 1 && (
        <nav
          aria-label="Pages"
          className="mt-5 flex items-center justify-between gap-3"
        >
          {page > 1 ? (
            <Button
              size="sm"
              variant="outline"
              icon={ChevronLeft}
              href={pageHref(page - 1)}
            >
              Newer
            </Button>
          ) : (
            <span />
          )}
          <span className="text-small text-muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Button
              size="sm"
              variant="outline"
              trailingIcon={ChevronRight}
              href={pageHref(page + 1)}
            >
              Older
            </Button>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
