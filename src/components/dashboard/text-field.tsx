import { useId } from "react";
import { inputClass } from "@/components/form-styles";

type Props = {
  label: string;
  /** Untuk formulir yang dikirim sebagai FormData */
  name?: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "date" | "time" | "tel";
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
};

export function TextField({
  label,
  name,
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
}: Props) {
  const id = useId();
  const shared = {
    id,
    name,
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
          autoComplete={isNumeric || type === "tel" ? "off" : undefined}
          {...(isPlain && {
            autoCapitalize: "none",
            autoCorrect: "off",
            spellCheck: false,
          })}
        />
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-invits-redup">
          {hint}
        </p>
      )}
    </div>
  );
}
