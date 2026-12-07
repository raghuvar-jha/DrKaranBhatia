"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SEARCH_COOKIE } from "@/lib/admin/appointments";
import { requireAdmin } from "@/lib/admin/session";
import {
  filterSchema,
  notesChangeSchema,
  searchSchema,
  statusChangeSchema,
} from "@/lib/admin/validators";
import { logError } from "@/lib/api";
import { connectDb } from "@/lib/db";
import { Appointment } from "@/models/Appointment";

// Anyone can call these, so each one checks who's asking.

const PATH = "/admin/appointments";

export type Result = { ok: true } | { ok: false; message: string };

export async function changeStatus(input: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = statusChangeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request" };
  const { id, status } = parsed.data;
  return update(id, { status });
}

export async function changeNotes(input: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = notesChangeSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]!.message };
  }
  const { id, notes } = parsed.data;
  return update(id, { notes });
}

/** Takes the search box and the filters. */
export async function applyFilters(form: FormData) {
  await requireAdmin();
  const fields = Object.fromEntries(form);
  const search = searchSchema.parse(fields.search);
  const jar = await cookies();
  if (search) {
    jar.set(SEARCH_COOKIE, search, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60,
    });
  } else {
    jar.delete(SEARCH_COOKIE);
  }

  const filters = Object.entries(filterSchema.parse(fields)).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );
  redirect(
    filters.length > 0 ? `${PATH}?${new URLSearchParams(filters)}` : PATH,
  );
}

async function update(
  id: string,
  change: { status: string } | { notes: string },
): Promise<Result> {
  try {
    await connectDb();
    const { matchedCount } = await Appointment.updateOne(
      { _id: id },
      { $set: change },
      { runValidators: true },
    );
    if (matchedCount === 0) {
      return { ok: false, message: "That request no longer exists." };
    }
  } catch (error) {
    logError("Appointment update", error);
    return { ok: false, message: "That wasn't saved. Please try again." };
  }
  revalidatePath(PATH);
  return { ok: true };
}
