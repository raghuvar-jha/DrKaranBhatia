import { bookingWindow, isClinicOpenOn } from "@/lib/validators";

const DAY_MS = 24 * 60 * 60 * 1000;

const format = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** The next dates a clinic is open after `today` (YYYY-MM-DD). */
export function nextOpenDates(
  today: string,
  schedule: { day: number }[],
  count: number,
) {
  const { max } = bookingWindow(new Date(today));
  const dates: { value: string; label: string }[] = [];
  for (
    let time = Date.parse(today) + DAY_MS;
    dates.length < count && time <= Date.parse(max);
    time += DAY_MS
  ) {
    const value = new Date(time).toISOString().slice(0, 10);
    if (isClinicOpenOn(value, schedule)) {
      dates.push({ value, label: format.format(time) });
    }
  }
  return dates;
}

/** "9876543210" → "98xxxxxx10" */
export function maskPhone(phone: string) {
  return `${phone.slice(0, 2)}xxxxxx${phone.slice(-2)}`;
}
