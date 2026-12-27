import { Plus } from "lucide-react";

type Props = { children: string; onClick: () => void };

/** Tombol lebar bergaris putus-putus di akhir daftar isian. */
export function AddButton({ children, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-invits-tepi px-5 font-medium text-invits-cokelat transition-colors hover:border-invits-cokelat hover:bg-invits-krem motion-reduce:transition-none"
    >
      <Plus aria-hidden className="size-5" />
      {children}
    </button>
  );
}
