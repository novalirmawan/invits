import { secondaryButtonClass } from "@/components/form-styles";
import { useId } from "react";

type Props = {
  label: string;
  accept: string;
  disabled: boolean;
  isMultiple?: boolean;
  onPick: (files: File[]) => void;
};

/** Tombol pilih file dari HP. */
export function FilePicker({
  label,
  accept,
  disabled,
  isMultiple,
  onPick,
}: Props) {
  const id = useId();
  return (
    <>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={isMultiple}
        disabled={disabled}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Dikosongkan supaya file yang sama bisa dipilih lagi.
          event.target.value = "";
          if (files.length > 0) onPick(files);
        }}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className={`${secondaryButtonClass} cursor-pointer outline-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-invits-cokelat peer-disabled:cursor-default peer-disabled:opacity-60`}
      >
        {label}
      </label>
    </>
  );
}
