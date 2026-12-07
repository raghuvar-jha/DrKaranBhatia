import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Props shared by Input, Select and Textarea. */
export type FieldProps = {
  label: string;
  /** Hide the label visually; screen readers still get it. */
  hideLabel?: boolean;
  icon?: LucideIcon;
  error?: string;
};

/**
 * Styles for the control itself. No font-size here: globals.css keeps form
 * controls at 16px on touch devices so iOS doesn't zoom.
 */
export function controlClasses({
  icon,
  className,
}: {
  icon: boolean;
  className?: string;
}) {
  return cn(
    "block w-full min-w-0 rounded-sm border border-line bg-white text-ink transition-colors placeholder:text-placeholder",
    "focus:border-primary-500 focus:ring-3 focus:ring-primary-200 focus:outline-hidden",
    "disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted",
    "aria-invalid:border-danger aria-invalid:focus:ring-danger/20",
    icon ? "pl-[42px]" : "pl-3.5",
    "pr-3.5",
    className,
  );
}

/** Accessibility attributes that tie a control to its error message. */
export function errorProps(id: string, error?: string, describedBy?: string) {
  const ids = [describedBy, error && errorId(id)].filter(Boolean).join(" ");
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": ids || undefined,
  };
}

const errorId = (id: string) => `${id}-error`;

export function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={errorId(id)} className="mt-1.5 text-small text-danger">
      {error}
    </p>
  );
}

type FieldShellProps = FieldProps & {
  id: string;
  required?: boolean;
  /** Where the leading icon sits: centred, or on the first line of a textarea. */
  iconAlign?: "center" | "top";
  className?: string;
  children: ReactNode;
};

/** Label, leading icon and error message around a control. */
export function FieldShell({
  id,
  label,
  hideLabel,
  icon: Icon,
  error,
  required,
  iconAlign = "center",
  className,
  children,
}: FieldShellProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <label
        htmlFor={id}
        className={cn(
          hideLabel
            ? "sr-only"
            : "mb-1.5 block text-small font-medium text-navy-900",
        )}
      >
        {label}
        {required && !hideLabel && (
          <span aria-hidden className="text-danger">
            {" "}
            *
          </span>
        )}
      </label>
      <div className="relative">
        {children}
        {Icon && (
          <Icon
            aria-hidden
            className={cn(
              "pointer-events-none absolute left-3.5 size-[18px] text-placeholder",
              iconAlign === "center"
                ? "top-1/2 -translate-y-1/2"
                : "top-[15px]",
            )}
          />
        )}
      </div>
      <FieldError id={id} error={error} />
    </div>
  );
}
