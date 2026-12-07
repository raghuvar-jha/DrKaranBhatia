import { connection } from "next/server";
import { findAppointments, getSearch } from "@/lib/admin/appointments";
import { toCsv } from "@/lib/admin/csv";
import { STATUS_LABELS } from "@/lib/admin/format";
import { getAdmin } from "@/lib/admin/session";
import { filterSchema } from "@/lib/admin/validators";
import { logError } from "@/lib/api";
import { todayInIndia } from "@/lib/validators";

export async function GET(request: Request) {
  await connection(); // so that the build doesn't try it
  try {
    if (!(await getAdmin())) {
      return Response.json(
        { ok: false, message: "Please sign in." },
        { status: 401 },
      );
    }
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const appointments = await findAppointments(
      filterSchema.parse(params),
      await getSearch(),
    );

    const csv = toCsv([
      [
        "Received",
        "Name",
        "Phone",
        "Email",
        "Age",
        "Clinic",
        "Treatment",
        "Preferred date",
        "Preferred time",
        "Status",
        "Message",
        "Notes",
        "Form",
        "Campaign",
      ],
      ...appointments.map((row) => [
        receivedAt.format(new Date(row.createdAt)),
        row.name,
        row.phone,
        row.email,
        row.age,
        row.clinic,
        row.service,
        row.preferredDate,
        row.preferredSlot,
        STATUS_LABELS[row.status],
        row.message,
        row.notes,
        row.source,
        row.campaign,
      ]),
    ]);

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="appointments-${todayInIndia()}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    logError("Export", error);
    return Response.json(
      { ok: false, message: "The export failed. Please try again." },
      { status: 500 },
    );
  }
}

// "2026-12-07 19:15:00", which spreadsheets can sort.
const receivedAt = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short",
  timeStyle: "medium",
  timeZone: "Asia/Kolkata",
});
