import type { APPOINTMENT_STATUSES } from "@/lib/validators";

export type Status = (typeof APPOINTMENT_STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  new: "New",
  contacted: "Contacted",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  "no-show": "No-show",
};

const day = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const moment = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** "2026-12-07" → "Mon, 7 Dec, 2026" */
export const formatDay = (date: string) => day.format(new Date(date));

/** The time in India, e.g. "7 Dec, 7:15 pm". */
export const formatMoment = (iso: string) => moment.format(new Date(iso));
