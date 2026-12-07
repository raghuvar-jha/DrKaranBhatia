"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useFormStatus } from "react-dom";
import { applyFilters } from "@/app/admin/(panel)/appointments/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { STATUS_LABELS } from "@/lib/admin/format";
import type { Filters } from "@/lib/admin/validators";

type FilterFormProps = {
  filters: Filters;
  search: string;
  clinics: { value: string; label: string }[];
  isFiltered: boolean;
};

const statuses = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export function FilterForm({
  filters,
  search,
  clinics,
  isFiltered,
}: FilterFormProps) {
  const count = Object.values(filters).filter(Boolean).length;

  return (
    <div className="mt-4 rounded-lg border border-line bg-white p-4 shadow-card">
      <form action={applyFilters}>
        <div className="flex gap-2">
          <Input
            name="search"
            type="search"
            label="Search by name or phone"
            hideLabel
            placeholder="Name or phone"
            icon={Search}
            defaultValue={search}
            maxLength={80}
            autoComplete="off"
            className="flex-1"
          />
          <Submit />
        </div>
        <details open={count > 0 || undefined} className="mt-2">
          <summary className="flex min-h-12 w-fit cursor-pointer list-none items-center gap-2 text-small font-semibold text-primary-700 [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal aria-hidden className="size-4" />
            Filters{count > 0 && ` (${count})`}
          </summary>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Select
              name="status"
              label="Status"
              placeholder="Any status"
              options={statuses}
              defaultValue={filters.status ?? ""}
              className="max-sm:col-span-2"
            />
            <Select
              name="clinic"
              label="Clinic"
              placeholder="Any clinic"
              options={clinics}
              defaultValue={filters.clinic ?? ""}
              className="max-sm:col-span-2"
            />
            <Input
              name="from"
              type="date"
              label="Visit from"
              defaultValue={filters.from}
            />
            <Input
              name="to"
              type="date"
              label="Visit until"
              defaultValue={filters.to}
            />
          </div>
        </details>
      </form>
      {isFiltered && (
        // An empty form clears everything.
        <form action={applyFilters}>
          <button
            type="submit"
            className="min-h-12 text-small font-semibold text-primary-700 underline"
          >
            Clear search and filters
          </button>
        </form>
      )}
    </div>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "…" : "Search"}
    </Button>
  );
}
