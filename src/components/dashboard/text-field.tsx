import { useId } from "react";
import { inputClass } from "@/components/form-styles";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date" | "time";
  maxLength?: number;
  placeholder?: string;
  hint?: string;
  isRequired?: boolean;
  isMultiline?: boolean;
  rows?: number;
  /** Untuk nama akun: tanpa huruf besar otomatis dan koreksi ejaan */
  isPlain?: boolean;
  /** Buka papan ketik angka di HP */
  isNumeric?: boolean;
  /** Pilihan yang ditawarkan. Isian lain tetap boleh. */
  suggestions?: string[];
};

export function TextField({
  label,
  value,
  onChange,
  type = "text",
  maxLength,
  placeholder,
  hint,
  isRequired = false,
  isMultiline = false,
  rows = 4,
  isPlain = false,
  isNumeric = false,
  suggestions,
}: Props) {
  const id = useId();
  const shared = {
    id,
    value,
    maxLength,
    placeholder,
    required: isRequired,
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
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} py-3`}
        />
      ) : (
        <input
          {...shared}
          type={type}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} min-w-0`}
          inputMode={isNumeric ? "numeric" : undefined}
          list={suggestions && `${id}-list`}
          autoComplete={suggestions || isNumeric ? "off" : undefined}
          {...(isPlain && {
            autoCapitalize: "none",
            autoCorrect: "off",
            spellCheck: false,
          })}
        />
      )}
      {suggestions && (
        <datalist id={`${id}-list`}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-stone-600">
          {hint}
        </p>
      )}
    </div>
  );
}
