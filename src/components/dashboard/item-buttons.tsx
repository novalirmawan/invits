import { ArrowUp, Trash2 } from "lucide-react";
import { smallButtonClass } from "@/components/form-styles";

type Props = {
  /** Dibaca pembaca layar, misalnya "cerita 2" */
  itemName: string;
  /** Kosong untuk urutan pertama */
  onMoveUp?: () => void;
  onRemove: () => void;
  disabled?: boolean;
};

/** Tombol Naikkan dan Hapus untuk satu isian di dalam daftar. */
export function ItemButtons({
  itemName,
  onMoveUp,
  onRemove,
  disabled = false,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {onMoveUp && (
        <button
          type="button"
          onClick={onMoveUp}
          disabled={disabled}
          className={smallButtonClass}
        >
          <ArrowUp aria-hidden className="size-4" />
          <span>
            Naikkan<span className="sr-only"> {itemName}</span>
          </span>
        </button>
      )}
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        className={`${smallButtonClass} text-red-800`}
      >
        <Trash2 aria-hidden className="size-4" />
        <span>
          Hapus<span className="sr-only"> {itemName}</span>
        </span>
      </button>
    </div>
  );
}
