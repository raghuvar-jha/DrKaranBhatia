import { Resend } from "resend";
import { whatsappHref } from "./utils";
import type { AppointmentInput } from "./validators";

type Details = {
  appointment: AppointmentInput;
  clinic: string;
  service: string;
};

/** Tells the clinic about a request. Plain text: what patients type stays text. */
export async function sendAppointmentEmail(details: Details) {
  const { RESEND_API_KEY, RESEND_FROM_EMAIL, APPOINTMENT_NOTIFY_EMAIL } =
    process.env;
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !APPOINTMENT_NOTIFY_EMAIL) {
    console.warn("Appointment email not sent: email isn't set up");
    return;
  }

  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: RESEND_FROM_EMAIL,
    to: APPOINTMENT_NOTIFY_EMAIL.split(",").map((email) => email.trim()),
    replyTo: details.appointment.email,
    ...appointmentEmail(details),
  });
  // Not the message, which can quote the patient's details.
  if (error) throw new Error(`Resend: ${error.name}`);
}

export function appointmentEmail({ appointment, clinic, service }: Details) {
  const date = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(new Date(appointment.preferredDate));

  const text = [
    "New appointment request from the website. Please call the patient to confirm.",
    "",
    `Name: ${appointment.name.replace(/\s+/g, " ")}`,
    `Phone: +91 ${appointment.phone}`,
    `WhatsApp: ${whatsappHref(appointment.phone)}`,
    `Email: ${appointment.email ?? "-"}`,
    "",
    `Clinic: ${clinic}`,
    `Treatment: ${service}`,
    `Preferred date: ${date}`,
    `Preferred time: ${appointment.preferredSlot ?? "any"}`,
    `Message: ${appointment.message ?? "-"}`,
  ].join("\n");

  return { subject: `Appointment request: ${clinic}, ${date}`, text };
}
