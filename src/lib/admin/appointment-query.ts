import type { Filters } from "./validators";

/** The MongoDB filter for what staff are looking for. */
export function appointmentQuery(
  { status, clinic, from, to }: Filters,
  search = "",
) {
  const conditions: Record<string, unknown>[] = [];
  if (status) conditions.push({ status });
  if (clinic) conditions.push({ clinic });
  if (from || to) {
    // Dates are stored as midnight UTC.
    conditions.push({
      preferredDate: {
        ...(from && { $gte: new Date(from) }),
        ...(to && { $lte: new Date(to) }),
      },
    });
  }
  if (search) {
    conditions.push(
      phoneSearch(search) ?? {
        name: { $regex: escapeRegex(search), $options: "i" },
      },
    );
  }
  return conditions.length > 0 ? { $and: conditions } : {};
}

/** Numbers are stored as 10 digits, but can be searched for as "+91 98765 43210". */
function phoneSearch(search: string) {
  if (!/^[+\d\s()-]*\d[+\d\s()-]*$/.test(search)) return null;
  const digits = search.replace(/\D/g, "");
  const local =
    digits.length > 10
      ? digits.replace(/^(?:0091|91|0)(?=\d{10}$)/, "")
      : digits;
  return { phone: { $regex: local } };
}

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
