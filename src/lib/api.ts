import mongoose from "mongoose";
import type { ZodError } from "zod";
import { CONTACT } from "./constants";

/*
 * Shared by the public form endpoints. Never log a request or an error's
 * message: both can hold personal data.
 */

const MAX_BODY = 10_000;

/** The request's JSON object, or null if it isn't one. */
export async function readJson(
  request: Request,
): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return null;
  }
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return null;
    const body: unknown = JSON.parse(text);
    return body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function received(id: mongoose.Types.ObjectId) {
  return Response.json({ ok: true, id: id.toString() }, { status: 201 });
}

export function badRequest(errors: Record<string, string>) {
  return Response.json({ ok: false, errors }, { status: 400 });
}

/** The first problem with each field. */
export function invalid(error: ZodError) {
  const errors: Record<string, string> = {};
  for (const { path, message } of error.issues) {
    errors[String(path[0] ?? "form")] ??= message;
  }
  return badRequest(errors);
}

export function tooMany() {
  return Response.json(
    {
      ok: false,
      message: `Too many requests. Please try again in a few minutes, or call ${CONTACT.phone}.`,
    },
    { status: 429, headers: { "Retry-After": "600" } },
  );
}

export function failed() {
  return Response.json(
    {
      ok: false,
      message: `Something went wrong. Please call ${CONTACT.phone}.`,
    },
    { status: 500 },
  );
}

/** In development, forms can be tried without a database. Nothing is saved then. */
export function skipsSaving(what: string) {
  const skips =
    !process.env.MONGODB_URI && process.env.NODE_ENV === "development";
  if (skips) console.warn(`No MONGODB_URI: the ${what} was NOT saved`);
  return skips;
}

export function logError(what: string, error: unknown) {
  console.error(
    `${what} failed:`,
    error instanceof Error ? error.name : "unknown error",
  );
}
