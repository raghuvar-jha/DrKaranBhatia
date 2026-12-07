"use client";

import { Lock, Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { login } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "";
  const [error, action, isPending] = useActionState(login, "");

  // Kept here, because React empties the form after each try.
  const [email, setEmail] = useState("");

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      <Input
        name="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        label="Email"
        icon={Mail}
        type="email"
        autoComplete="username"
        required
      />
      <Input
        name="password"
        label="Password"
        icon={Lock}
        type="password"
        autoComplete="current-password"
        maxLength={72}
        required
      />
      <p role="alert" className="text-small text-danger empty:hidden">
        {error}
      </p>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
