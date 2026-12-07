import "server-only";

import { cookies } from "next/headers";
import { connectDb } from "@/lib/db";
import { Appointment } from "@/models/Appointment";
import { Clinic } from "@/models/Clinic";
import { Service } from "@/models/Service";
import { appointmentQuery } from "./appointment-query";
import { requireAdmin } from "./session";
import { searchSchema, type Filters } from "./validators";

const PAGE_SIZE = 20;
const EXPORT_MAX = 10_000;

/**
 * What staff are searching for: a patient's name or number. In a cookie, because
 * addresses end up in browser histories and server logs.
 */
export const SEARCH_COOKIE = "admin-search";

export async function getSearch() {
  return searchSchema.parse((await cookies()).get(SEARCH_COOKIE)?.value ?? "");
}

export type AdminAppointment = Awaited<ReturnType<typeof find>>[number];

export async function listAppointments(
  filters: Filters,
  search: string,
  page: number,
) {
  await requireAdmin();
  await connectDb();
  const query = appointmentQuery(filters, search);
  const total = await Appointment.countDocuments(query);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(page, pages);
  return {
    appointments: await find(query, PAGE_SIZE, (current - 1) * PAGE_SIZE),
    total,
    page: current,
    pages,
  };
}

/** For the export, which checks who's asking itself. */
export async function findAppointments(filters: Filters, search: string) {
  await connectDb();
  return find(appointmentQuery(filters, search), EXPORT_MAX);
}

/** Includes clinics that aren't shown on the site, which can have old requests. */
export async function getClinicOptions() {
  await requireAdmin();
  await connectDb();
  const clinics = await Clinic.find()
    .sort({ isPrimary: -1, order: 1 })
    .select("name city")
    .lean();
  return clinics.map(({ _id, name, city }) => ({
    value: _id.toString(),
    label: `${city} · ${name}`,
  }));
}

/** Newest first. Plain values only: they're sent to the browser. */
async function find(query: object, limit: number, skip = 0) {
  const docs = await Appointment.find(query)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .populate<{ clinic: { name: string; city: string } | null }>({
      path: "clinic",
      model: Clinic,
      select: "name city",
    })
    .populate<{ service: { title: string } | null }>({
      path: "service",
      model: Service,
      select: "title",
    })
    .lean();

  return docs.map((doc) => ({
    id: doc._id.toString(),
    name: doc.name,
    phone: doc.phone,
    email: doc.email,
    age: doc.age,
    clinic: doc.clinic ? `${doc.clinic.city} · ${doc.clinic.name}` : "Unknown",
    service: doc.service?.title ?? "Not sure / General check-up",
    preferredDate: doc.preferredDate.toISOString().slice(0, 10),
    preferredSlot: doc.preferredSlot,
    message: doc.message,
    status: doc.status,
    notes: doc.notes ?? "",
    source: doc.source,
    campaign: [doc.utm?.source, doc.utm?.campaign].filter(Boolean).join(" / "),
    createdAt: doc.createdAt.toISOString(),
  }));
}
