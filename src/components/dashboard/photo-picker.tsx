import { useId } from "react";

type Props = {
  label: string;
  disabled: boolean;
  isMultiple?: boolean;
  onPick: (files: File[]) => void;
};

/** Tombol pilih foto dari HP. */
export function PhotoPicker({ label, disabled, isMultiple, onPick }: Props) {
  const id = useId();
  return (
    <>
      <input
        id={id}
        type="file"
        // Tanpa HEIC, supaya iPhone mengubah fotonya ke JPG lebih dulu.
        accept="image/jpeg,image/png,image/webp"
        multiple={isMultiple}
        disabled={disabled}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Dikosongkan supaya foto yang sama bisa dipilih lagi.
          event.target.value = "";
          if (files.length > 0) onPick(files);
        }}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className="inline-flex min-h-12 cursor-pointer items-center rounded-lg border border-minimalis-sage px-5 font-semibold text-minimalis-sage outline-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-minimalis-sage peer-disabled:cursor-default peer-disabled:opacity-60"
      >
        {label}
      </label>
    </>
  );
}
