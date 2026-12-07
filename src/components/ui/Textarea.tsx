import { forwardRef, useId, type ComponentPropsWithoutRef } from "react";
import {
  controlClasses,
  errorProps,
  FieldShell,
  type FieldProps,
} from "./Field";

export type TextareaProps = FieldProps & ComponentPropsWithoutRef<"textarea">;

/** `className` applies to the wrapper, for grid placement and spacing. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { label, hideLabel, icon, error, className, id, rows = 4, ...props },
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
        iconAlign="top"
        className={className}
      >
        <textarea
          {...props}
          {...errorProps(fieldId, error, props["aria-describedby"])}
          ref={ref}
          id={fieldId}
          rows={rows}
          className={controlClasses({
            icon: Boolean(icon),
            className: "min-h-24 resize-y py-3",
          })}
        />
      </FieldShell>
    );
  },
);
