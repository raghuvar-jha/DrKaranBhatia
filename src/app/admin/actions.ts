"use server";

import { AuthError } from "next-auth";
import { cookies } from "next/headers";
import { signIn, signOut, TooManyAttempts } from "@/auth";
import { SEARCH_COOKIE } from "@/lib/admin/appointments";
import { loginSchema, safeNext } from "@/lib/admin/validators";
import { logError } from "@/lib/api";

const WRONG = "That email and password don't match.";

/** Returns what went wrong. If nothing did, it goes to the admin. */
export async function login(_: string, form: FormData): Promise<string> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return WRONG;

  try {
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: safeNext(form.get("next")),
    });
    return "";
  } catch (error) {
    if (!(error instanceof AuthError)) throw error; // it's the redirect
    if (error instanceof TooManyAttempts) {
      return "Too many tries. Please wait 15 minutes.";
    }
    if (error.type === "CredentialsSignin") return WRONG;
    logError("Sign-in", error);
    return "Signing in isn't working right now. Please try again later.";
  }
}

export async function logout() {
  (await cookies()).delete(SEARCH_COOKIE);
  await signOut({ redirectTo: "/admin/login" });
}
