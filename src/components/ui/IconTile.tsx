import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  teal: "bg-primary-50 text-primary-500",
  white: "border border-primary-100 bg-white text-primary-500",
  award: "bg-award-bg text-award",
  glass: "bg-white/15 text-white",
};

const sizes = {
  sm: "size-10 [&>svg]:size-5",
  md: "size-12 [&>svg]:size-6",
  lg: "size-14 [&>svg]:size-[26px]",
  xl: "size-16 rounded-lg [&>svg]:size-8",
};

type IconTileProps = {
  icon: LucideIcon;
  tone?: keyof typeof tones;
  size?: keyof typeof sizes;
  className?: string;
};

export function IconTile({
  icon: Icon,
  tone = "teal",
  size = "md",
  className,
}: IconTileProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md",
        tones[tone],
        sizes[size],
        className,
      )}
    >
      <Icon aria-hidden />
    </span>
  );
}
