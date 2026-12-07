import { Check } from "lucide-react";
import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { errorProps, FieldError } from "./Field";

export type CheckboxProps = Omit<ComponentPropsWithoutRef<"input">, "type"> & {
  /** May contain a link, e.g. to the privacy policy. */
  label: ReactNode;
  error?: string;
};

/** The whole 48px row is tappable on mobile. `className` applies to the wrapper. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox({ label, error, className, id, ...props }, ref) {
    const autoId = useId();
    const fieldId = id ?? autoId;

    return (
      <div className={className}>
        <label
          htmlFor={fieldId}
          className="flex min-h-12 cursor-pointer items-center gap-2.5 text-small text-muted has-disabled:cursor-not-allowed has-disabled:opacity-60 lg:min-h-0 lg:items-start lg:gap-2 lg:text-[12.5px] lg:leading-[17px]"
        >
          <span className="relative flex shrink-0">
            <input
              {...props}
              {...errorProps(fieldId, error, props["aria-describedby"])}
              ref={ref}
              id={fieldId}
              type="checkbox"
              className={cn(
                "peer size-5 appearance-none rounded-[4px] border border-placeholder bg-white transition-colors checked:border-primary-500 checked:bg-primary-500 lg:size-4 forced-colors:appearance-auto",
                "cursor-[inherit] aria-invalid:border-danger",
              )}
            />
            <Check
              aria-hidden
              strokeWidth={3}
              className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-white peer-checked:block lg:size-3 forced-colors:hidden!"
            />
          </span>
          <span>{label}</span>
        </label>
        <FieldError id={fieldId} error={error} />
      </div>
    );
  },
);
