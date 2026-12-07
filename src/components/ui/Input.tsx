import { forwardRef, useId, type ComponentPropsWithoutRef } from "react";
import {
  controlClasses,
  errorProps,
  FieldShell,
  type FieldProps,
} from "./Field";

export type InputProps = FieldProps & ComponentPropsWithoutRef<"input">;

// Date fields: drop the native look so iOS respects our height, and stretch the
// invisible picker button over the field so a click anywhere opens it.
const dateClasses =
  "appearance-none text-left [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-date-and-time-value]:text-left";

/** `className` applies to the wrapper, for grid placement and spacing. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hideLabel, icon, error, className, id, type = "text", ...props },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <FieldShell
      id={fieldId}
      label={label}
      hideLabel={hideLabel}
      icon={icon}
      error={error}
      required={props.required}
      className={className}
    >
      <input
        {...props}
        {...errorProps(fieldId, error, props["aria-describedby"])}
        ref={ref}
        id={fieldId}
        type={type}
        className={controlClasses({
          icon: Boolean(icon),
          className: ["h-12 lg:h-[46px]", type === "date" && dateClasses]
            .filter(Boolean)
            .join(" "),
        })}
      />
    </FieldShell>
  );
});
