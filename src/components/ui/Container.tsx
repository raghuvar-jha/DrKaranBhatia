import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Page-width wrapper: 1280px of content plus gutters. The gutters are kept at
 * every width so content never touches the edge of a 1280px screen, and grow
 * to clear the notch on phones held sideways.
 */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1344px] pr-[max(1.25rem,env(safe-area-inset-right))] pl-[max(1.25rem,env(safe-area-inset-left))] md:pr-[max(2rem,env(safe-area-inset-right))] md:pl-[max(2rem,env(safe-area-inset-left))]",
        className,
      )}
      {...props}
    />
  );
}
