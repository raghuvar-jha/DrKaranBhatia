import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "border-transparent bg-primary-500 text-white shadow-teal hover:bg-primary-600",
  outline:
    "border-primary-200 bg-white text-primary-600 hover:border-primary-500 hover:bg-primary-50",
  white: "border-transparent bg-white text-navy-900 hover:bg-primary-50",
  glass: "border-white/30 bg-white/15 text-white hover:bg-white/25",
};

// 48px tall on touch layouts, the compact reference heights from `lg` up.
const sizes = {
  md: "h-12 gap-2.5 px-[22px] lg:h-[46px]",
  sm: "h-12 gap-2 px-3 lg:h-10 lg:text-[13.5px]",
};

type BaseProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  icon?: LucideIcon;
  trailingIcon?: LucideIcon;
  children: ReactNode;
};

type ButtonAsLink = BaseProps & { href: string } & Omit<
    ComponentProps<"a">,
    "href"
  >;
type ButtonAsButton = BaseProps & {
  href?: undefined;
} & ComponentProps<"button">;

export type ButtonProps = ButtonAsLink | ButtonAsButton;

/** Renders a link when given `href` (including `tel:` and external URLs), otherwise a button. */
export function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  trailingIcon: TrailingIcon,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex shrink-0 items-center justify-center rounded-md border text-[15px] font-semibold whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {Icon && <Icon aria-hidden className="size-[18px] shrink-0" />}
      <span>{children}</span>
      {TrailingIcon && (
        <TrailingIcon aria-hidden className="size-[18px] shrink-0" />
      )}
    </>
  );

  if (props.href === undefined) {
    return (
      <button type="button" {...props} className={classes}>
        {content}
      </button>
    );
  }

  // A download isn't a page for the router to open.
  if (/^[/#?]/.test(props.href) && props.download === undefined) {
    return (
      <Link {...props} className={classes}>
        {content}
      </Link>
    );
  }

  const newTab = /^https?:/.test(props.href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : undefined;

  return (
    <a {...newTab} {...props} className={classes}>
      {content}
    </a>
  );
}
