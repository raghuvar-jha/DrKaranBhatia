import type { ClinicData } from "./validators";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Rows for a clinic's schedule box. Days with the same hours share one, e.g.
 * "Mon · Wed · Fri" and "9:00–10:30 AM · 2:30–4:00 PM".
 */
export function scheduleRows({
  schedule,
  visitFrequency,
}: Pick<ClinicData, "schedule" | "visitFrequency">) {
  if (schedule.length === 0) {
    // e.g. "Once a month — call to confirm"
    const [visits, next] = (visitFrequency ?? "Call to confirm").split(" — ");
    const rows = [{ label: "Visits", value: capitalise(visits!) }];
    if (next) rows.push({ label: "Next date", value: capitalise(next) });
    return rows;
  }

  const days = new Map<string, string[]>();
  for (const { day, sessions } of schedule) {
    const hours = sessions
      .map(({ start, end }) => formatHours(start, end))
      .join(" · ");
    days.set(hours, [...(days.get(hours) ?? []), DAYS[day]!]);
  }
  return [...days].map(([value, names]) => ({
    label: names.join(" · "),
    value,
  }));
}

/** "Mon, Wed, Fri" */
export function openDays(schedule: { day: number }[]) {
  return schedule.map(({ day }) => DAYS[day]).join(", ");
}

/** "09:00", "10:30" → "9:00–10:30 AM" */
function formatHours(start: string, end: string) {
  const [from, fromHalf] = to12Hour(start);
  const [to, toHalf] = to12Hour(end);
  return fromHalf === toHalf
    ? `${from}–${to} ${toHalf}`
    : `${from} ${fromHalf}–${to} ${toHalf}`;
}

function to12Hour(time: string) {
  const [hours, minutes] = time.split(":");
  const hour = Number(hours);
  return [`${hour % 12 || 12}:${minutes}`, hour < 12 ? "AM" : "PM"] as const;
}

function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
