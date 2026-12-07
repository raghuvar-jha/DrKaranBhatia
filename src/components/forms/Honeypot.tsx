import { HONEYPOT } from "@/lib/validators";

/** Off-screen rather than display: none, which some bots skip. */
export function Honeypot() {
  return (
    <div
      aria-hidden
      className="absolute -left-[9999px] size-px overflow-hidden"
    >
      <label>
        Leave this empty
        <input name={HONEYPOT} tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
