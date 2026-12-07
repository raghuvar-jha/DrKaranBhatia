import type { ComponentProps } from "react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

/** Full-width band with the standard spacing. Name it with `aria-labelledby`. */
export function Section({
  className,
  children,
  ...props
}: ComponentProps<"section">) {
  return (
    <section className={cn("py-14 lg:py-[88px]", className)} {...props}>
      <Container>{children}</Container>
    </section>
  );
}
