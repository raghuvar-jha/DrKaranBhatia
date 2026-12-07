import { z } from "zod";
import { APPOINTMENT_STATUSES } from "@/lib/validators";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  // bcrypt ignores what comes after 72 bytes.
  password: z.string().min(1).max(72),
});

/** Where to go after signing in: only ever within the admin. */
export function safeNext(next: unknown) {
  return typeof next === "string" && /^\/admin(?:[/?]|$)/.test(next)
    ? next
    : "/admin/appointments";
}

export const objectIdSchema = z.string().regex(/^[0-9a-f]{24}$/);

export const statusChangeSchema = z.object({
  id: objectIdSchema,
  status: z.enum(APPOINTMENT_STATUSES),
});

export const NOTES_MAX = 2000;

export const notesChangeSchema = z.object({
  id: objectIdSchema,
  notes: z
    .string()
    .trim()
    .max(NOTES_MAX, `Keep the notes under ${NOTES_MAX} characters`),
});

export const searchSchema = z.string().trim().max(80).catch("");

// What's wrong in the address is ignored rather than reported.
export const filterSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES).optional().catch(undefined),
  clinic: objectIdSchema.optional().catch(undefined),
  from: z.iso.date().optional().catch(undefined),
  to: z.iso.date().optional().catch(undefined),
});

export const pageSchema = z.coerce.number().int().min(1).max(100_000).catch(1);

export type Filters = z.output<typeof filterSchema>;
