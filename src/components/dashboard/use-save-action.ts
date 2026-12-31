import { useRouter } from "next/navigation";
import { useActionState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import type { StepFlow } from "@/lib/edit-steps";

/**
 * Simpan isian, lalu buka langkah berikutnya kalau undangannya masih draf.
 * Pindahnya dari sini, bukan redirect() di server, karena redirect() memasang
 * ulang formulir sehingga tampak kosong saat pengguna menekan tombol kembali.
 */
export function useSaveAction<Input>(
  action: (state: SaveState, input: Input) => Promise<SaveState>,
  flow: StepFlow | undefined,
) {
  const router = useRouter();
  return useActionState(async (previous: SaveState, input: Input) => {
    const result = await action(previous, input);
    if (result.isSaved && flow?.isGuided) router.push(flow.next.href);
    return result;
  }, {});
}
