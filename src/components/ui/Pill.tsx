import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PillProps = {
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
};

export function Pill({ icon: Icon, children, className }: PillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-primary-100 bg-primary-50 px-3 py-[5.5px] text-pill text-primary-700",
        className,
      )}
    >
      {Icon && <Icon aria-hidden className="size-3.5 shrink-0" />}
      {children}
    </span>
  );
}
