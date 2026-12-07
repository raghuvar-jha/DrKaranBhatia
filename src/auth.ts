import "server-only";

import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { passwordStamp } from "./lib/admin/password-stamp";
import { loginSchema } from "./lib/admin/validators";
import { connectDb } from "./lib/db";
import { createRateLimiter } from "./lib/rate-limit";
import { AdminUser } from "./models/AdminUser";

export class TooManyAttempts extends CredentialsSignin {
  code = "too-many";
}

// Here rather than in the login form's action, because Auth.js also has an
// endpoint of its own that takes passwords.
const isAllowed = createRateLimiter({ name: "login", limit: 10, minutes: 15 });

// Compared with when there's no such user, so that it takes as long as if there were.
const NO_ONE = bcrypt.hashSync("no one has this password", 12);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials, request) {
        if (!(await isAllowed(request))) throw new TooManyAttempts();

        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        await connectDb();
        const user = await AdminUser.findOne({ email })
          .select("+passwordHash")
          .lean();
        const matches = await bcrypt.compare(
          password,
          user?.passwordHash ?? NO_ONE,
        );
        if (!user || !matches) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          stamp: passwordStamp(user.passwordHash),
        };
      },
    }),
  ],
  logger: {
    // Not the whole error, whose cause can hold what was typed.
    error: (error) => {
      if (!(error instanceof CredentialsSignin)) {
        console.error("Auth failed:", error.name);
      }
    },
  },
});
