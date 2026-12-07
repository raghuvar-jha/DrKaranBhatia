import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import { connectDb } from "@/lib/db";
import { AdminUser } from "@/models/AdminUser";
import { passwordStamp } from "./password-stamp";

/**
 * The signed-in member of staff, or null. Checks the database, so that removing
 * someone or changing their password takes effect at once.
 */
export const getAdmin = cache(async () => {
  const session = await auth();
  const { id, stamp } = session?.user ?? {};
  if (!id || !stamp) return null;

  await connectDb();
  const user = await AdminUser.findById(id).select("+passwordHash").lean();
  if (!user || passwordStamp(user.passwordHash) !== stamp) return null;
  return { id, name: user.name, role: user.role };
});

/** For pages and server actions. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}
