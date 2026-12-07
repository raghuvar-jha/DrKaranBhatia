import mongoose from "mongoose";
import { after } from "next/server";
import {
  badRequest,
  failed,
  invalid,
  logError,
  readJson,
  received,
  skipsSaving,
  tooMany,
} from "@/lib/api";
import { connectDb } from "@/lib/db";
import { sendAppointmentEmail } from "@/lib/email";
import { getClinics, getServices } from "@/lib/queries";
import { createRateLimiter } from "@/lib/rate-limit";
import { appointmentSchemaFor, HONEYPOT } from "@/lib/validators";
import { Appointment } from "@/models/Appointment";

const isAllowed = createRateLimiter({
  name: "appointments",
  limit: 5,
  minutes: 10,
});

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return badRequest({ form: "Invalid request" });

  try {
    const [clinics, services] = await Promise.all([
      getClinics(),
      getServices(),
    ]);

    const parsed = appointmentSchemaFor(clinics).safeParse(body);
    if (!parsed.success) return invalid(parsed.error);

    // Let bots think it worked.
    if (body[HONEYPOT]) return received(new mongoose.Types.ObjectId());

    if (!(await isAllowed(request))) return tooMany();

    const appointment = parsed.data;
    const clinic = clinics.find(({ slug }) => slug === appointment.clinic)!;
    const service = services.find(({ slug }) => slug === appointment.service);
    if (appointment.service && !service) {
      return badRequest({ service: "Select a treatment" });
    }

    const id = await save({
      ...appointment,
      clinic: clinic.id,
      service: service?.id ?? null,
    });

    // The request is saved, so a failing email mustn't fail it.
    after(() =>
      sendAppointmentEmail({
        appointment,
        clinic: `${clinic.name}, ${clinic.city}`,
        service: service?.title ?? "Not sure / General check-up",
      }).catch((error: unknown) => logError("Appointment email", error)),
    );

    return received(id);
  } catch (error) {
    logError("Appointment", error);
    return failed();
  }
}

async function save(appointment: Record<string, unknown>) {
  if (skipsSaving("appointment request")) return new mongoose.Types.ObjectId();
  await connectDb();
  const { _id } = await Appointment.create(appointment);
  return _id;
}
