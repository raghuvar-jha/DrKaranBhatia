import { ChevronDown } from "lucide-react";
import { forwardRef, useId, type ComponentPropsWithoutRef } from "react";
import {
  controlClasses,
  errorProps,
  FieldShell,
  type FieldProps,
} from "./Field";

export type SelectProps = FieldProps &
  Omit<ComponentPropsWithoutRef<"select">, "children" | "multiple"> & {
    options: { value: string; label: string; disabled?: boolean }[];
    /** Shown while nothing is chosen; its value is an empty string. */
    placeholder?: string;
  };

/** Native select, so phones show their own picker. `className` applies to the wrapper. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      label,
      hideLabel,
      icon,
      error,
      className,
      id,
      options,
      placeholder,
      ...props
    },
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
        <select
          {...props}
          {...errorProps(fieldId, error, props["aria-describedby"])}
          ref={ref}
          id={fieldId}
          className={controlClasses({
            icon: Boolean(icon),
            className:
              "h-12 appearance-none truncate pr-10 *:text-ink has-[option[value='']:checked]:text-placeholder lg:h-[46px]",
          })}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-[18px] -translate-y-1/2 text-placeholder"
        />
      </FieldShell>
    );
  },
);
