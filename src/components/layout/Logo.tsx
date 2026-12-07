import Link from "next/link";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { LogoEye } from "./LogoEye";

/** Wordmark until the client supplies a logo. */
export function Logo({
  tone = "light",
  className,
}: {
  /** Background it sits on. */
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label={`${SITE.name}, ${SITE.title}: home`}
      className={cn(
        "group inline-flex min-h-12 items-center gap-2.5 rounded-md xl:gap-3",
        className,
      )}
    >
      <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-logo transition-transform duration-300 group-hover:scale-110 before:absolute before:inset-y-0 before:-left-full before:w-1/2 before:-skew-x-12 before:bg-white/40 before:blur-xs motion-safe:animate-glow motion-safe:before:animate-shine motion-reduce:transition-none xl:size-[46px]">
        <LogoEye className="relative size-7 xl:size-8" />
      </span>
      <span className="whitespace-nowrap">
        <span
          className={cn(
            "block font-heading text-[17px] leading-[1.2] font-extrabold xl:text-[19px]",
            tone === "light" ? "text-navy-900" : "text-white",
          )}
        >
          {SITE.name}
        </span>
        <span
          className={cn(
            "block text-[9.5px] leading-[1.6] font-semibold tracking-[0.14em] uppercase xl:text-[11px]",
            tone === "light" ? "text-primary-600" : "text-primary-200",
          )}
        >
          {SITE.title}
        </span>
      </span>
    </Link>
  );
}
