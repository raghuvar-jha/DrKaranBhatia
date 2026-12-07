import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card } from "./Card";

export type Stat = {
  icon: LucideIcon;
  /** A node so it can be wrapped in <CountUp>. */
  value: ReactNode;
  /** Use "\n" to force a line break. */
  label: string;
};

/** 2×2 grid of four numbers with inner dividers. */
export function StatsCard({
  stats,
  className,
}: {
  stats: Stat[];
  className?: string;
}) {
  return (
    <Card as="dl" className={cn("grid grid-cols-2 p-2", className)}>
      {stats.map(({ icon: Icon, value, label }) => (
        <div
          key={label}
          className="flex flex-col p-4 odd:border-r odd:border-line nth-[-n+2]:border-b nth-[-n+2]:border-line lg:px-[22px] lg:py-6"
        >
          <dt className="order-last text-small whitespace-pre-line text-muted lg:leading-[23px]">
            {label}
          </dt>
          <dd>
            <Icon
              aria-hidden
              className="mb-3.5 size-[26px] text-primary-500 lg:mb-[18px]"
            />
            <span className="block font-heading text-stat text-primary-500">
              {value}
            </span>
          </dd>
        </div>
      ))}
    </Card>
  );
}
