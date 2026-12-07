import type { NextAuthConfig } from "next-auth";

declare module "next-auth" {
  interface User {
    /** Changes with the password, which signs everyone out. */
    stamp?: string;
  }
}

/** What proxy.ts needs, without the database. The rest is in auth.ts. */
export const authConfig = {
  // Staff share phones and computers, so not for long.
  session: { strategy: "jwt", maxAge: 12 * 60 * 60 },
  pages: { signIn: "/admin/login", error: "/admin/login" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      return user ? { ...token, sub: user.id, stamp: user.stamp } : token;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.stamp =
        typeof token.stamp === "string" ? token.stamp : undefined;
      return session;
    },
  },
} satisfies NextAuthConfig;
