import { createHash } from "node:crypto";

/** Kept in the session, to tell whether the password has changed since. */
export function passwordStamp(passwordHash: string) {
  return createHash("sha256")
    .update(passwordHash)
    .digest("base64url")
    .slice(0, 16);
}
