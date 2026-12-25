"use client";

import { startTransition, useActionState, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import { inputClass, textLinkClass } from "@/components/form-styles";
import { type GiftInput, giftLimits, giftTypes } from "@/lib/gift-input";
import { SaveBar } from "./save-bar";
import { SuggestField } from "./suggest-field";
import { TextField } from "./text-field";

type Props = {
  action: (state: SaveState, gifts: GiftInput[]) => Promise<SaveState>;
  gifts: GiftInput[];
  /** Langkah berikutnya */
  next: { href: string; label: string };
};

function createGift(): GiftInput {
  return {
    id: crypto.randomUUID(),
    type: "bank",
    provider: "",
    holder: "",
    number: "",
    address: "",
  };
}

export function GiftsForm({ action, gifts: savedGifts, next }: Props) {
  const [state, submit, isPending] = useActionState(action, {});
  const [isDirty, setIsDirty] = useState(false);
  const [gifts, setGifts] = useState(savedGifts);

  function change(changed: GiftInput[]) {
    setGifts(changed);
    setIsDirty(true);
  }

  function changeGift(id: string, values: Partial<GiftInput>) {
    change(
      gifts.map((gift) => (gift.id === id ? { ...gift, ...values } : gift)),
    );
  }

  function moveUp(index: number) {
    const changed = [...gifts];
    changed.splice(index - 1, 0, ...changed.splice(index, 1));
    change(changed);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setIsDirty(false);
        startTransition(() => submit(gifts));
      }}
      className="mt-2 max-w-lg"
    >
      <ol className="divide-y divide-stone-300">
        {gifts.map((gift, index) => {
          const field = (
            key: "provider" | "holder" | "number" | "address",
            maxLength: number,
          ) => ({
            value: gift[key],
            maxLength,
            isRequired: true,
            onChange: (value: string) => changeGift(gift.id, { [key]: value }),
          });
          const isBank = gift.type === "bank";
          return (
            <li key={gift.id} className="space-y-5 py-7">
              <h2 className="text-lg font-semibold">Amplop {index + 1}</h2>
              <label className="block font-medium">
                Jenis
                <select
                  value={gift.type}
                  onChange={({ target }) =>
                    changeGift(gift.id, {
                      type: target.value as GiftInput["type"],
                    })
                  }
                  className={`${inputClass} font-normal`}
                >
                  {Object.entries(giftTypes).map(([value, { label }]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              {gift.type === "address" ? (
                <>
                  <TextField
                    label="Nama penerima"
                    {...field("holder", giftLimits.holder)}
                  />
                  <TextField
                    label="Alamat lengkap"
                    isMultiline
                    rows={3}
                    {...field("address", giftLimits.address)}
                  />
                </>
              ) : (
                <>
                  <SuggestField
                    label={isBank ? "Nama bank" : "Nama e-wallet"}
                    placeholder={isBank ? "BCA" : "GoPay"}
                    suggestions={giftTypes[gift.type].suggestions}
                    {...field("provider", giftLimits.provider)}
                  />
                  <TextField
                    label={isBank ? "Nomor rekening" : "Nomor HP"}
                    isNumeric
                    {...field("number", giftLimits.numberInput)}
                  />
                  <TextField
                    label="Nama pemilik"
                    hint={`Tulis sama persis dengan nama di ${isBank ? "rekening" : "e-wallet"}, supaya tamu yakin tujuannya benar.`}
                    {...field("holder", giftLimits.holder)}
                  />
                </>
              )}
              <div className="flex gap-6">
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => moveUp(index)}
                    className={textLinkClass}
                  >
                    Naikkan<span className="sr-only"> amplop {index + 1}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    change(gifts.filter(({ id }) => id !== gift.id))
                  }
                  className={`${textLinkClass} text-red-800`}
                >
                  Hapus<span className="sr-only"> amplop {index + 1}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      {gifts.length < giftLimits.count ? (
        <button
          type="button"
          onClick={() => change([...gifts, createGift()])}
          className="mt-3 mb-10 min-h-12 w-full rounded-lg border border-minimalis-sage px-5 font-semibold text-minimalis-sage sm:w-auto"
        >
          Tambah Amplop
        </button>
      ) : (
        <p className="mt-3 mb-10 text-stone-600">
          Paling banyak {giftLimits.count} amplop.
        </p>
      )}

      <SaveBar
        state={state}
        isPending={isPending}
        isDirty={isDirty}
        label="Simpan Perubahan"
        next={next}
      />
    </form>
  );
}
