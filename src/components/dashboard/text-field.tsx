import { useId } from "react";
import { inputClass } from "@/components/form-styles";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  placeholder?: string;
  hint?: string;
  isMultiline?: boolean;
  /** Untuk nama akun: tanpa huruf besar otomatis dan koreksi ejaan */
  isPlain?: boolean;
};

export function TextField({
  label,
  value,
  onChange,
  maxLength,
  placeholder,
  hint,
  isMultiline = false,
  isPlain = false,
}: Props) {
  const id = useId();
  const shared = {
    id,
    value,
    maxLength,
    placeholder,
    "aria-describedby": hint ? `${id}-hint` : undefined,
  };
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {isMultiline ? (
        <textarea
          {...shared}
          rows={4}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} py-3`}
        />
      ) : (
        <input
          {...shared}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
          {...(isPlain && {
            autoCapitalize: "none",
            autoCorrect: "off",
            spellCheck: false,
          })}
        />
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-stone-600">
          {hint}
        </p>
      )}
    </div>
  );
}
