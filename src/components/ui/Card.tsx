import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/utils";

type CardProps = ComponentProps<"div"> & {
  as?: ElementType;
  /** Lift on hover (pointer devices only). */
  interactive?: boolean;
};

/** Surface only; padding is up to the caller. */
export function Card({
  as: Tag = "div",
  interactive = false,
  className,
  ...props
}: CardProps) {
  return (
    <Tag
      className={cn(
        "rounded-lg border border-line bg-white shadow-card",
        interactive &&
          "transition duration-200 hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-float motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
      {...props}
    />
  );
}
