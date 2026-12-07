/**
 * Creates the admin login, or resets its password: `npm run seed:admin`.
 * Takes ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD from .env.local. Resetting a
 * password signs that person out everywhere.
 */
import { existsSync } from "node:fs";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { AdminUser } from "@/models/AdminUser";

const schema = z.object({
  ADMIN_SEED_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
  ADMIN_SEED_PASSWORD: z
    .string()
    .min(12, "use at least 12 characters")
    .refine((text) => Buffer.byteLength(text) <= 72, "use at most 72 bytes"),
});

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");

  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    // Zod's own message could show the password.
    throw new Error(
      parsed.error.issues
        .map(({ path, message }) => `${path.join(".")}: ${message}`)
        .join("\n"),
    );
  }
  const { ADMIN_SEED_EMAIL: email, ADMIN_SEED_PASSWORD: password } =
    parsed.data;

  await connectDb();
  await AdminUser.createIndexes();
  const passwordHash = await bcrypt.hash(password, 12);
  const { upsertedCount } = await AdminUser.updateOne(
    { email },
    { $set: { passwordHash }, $setOnInsert: { name: "Admin", role: "admin" } },
    { upsert: true, runValidators: true },
  );
  console.log(upsertedCount ? "Admin created." : "Password reset.");
  console.log("You can now remove ADMIN_SEED_PASSWORD from .env.local.");
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Failed");
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
