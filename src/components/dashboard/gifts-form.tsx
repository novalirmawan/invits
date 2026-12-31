"use client";

import { startTransition, useState } from "react";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import {
  cardClass,
  cardTitleClass,
  inputClass,
} from "@/components/form-styles";
import { type GiftInput, giftLimits, giftTypes } from "@/lib/gift-input";
import { AddButton } from "./add-button";
import { ItemButtons } from "./item-buttons";
import type { StepFlow } from "@/lib/edit-steps";
import { useSaveAction } from "./use-save-action";
import { SaveBar } from "./save-bar";
import { SuggestField } from "./suggest-field";
import { TextField } from "./text-field";

type Props = {
  action: (state: SaveState, gifts: GiftInput[]) => Promise<SaveState>;
  gifts: GiftInput[];
  flow: StepFlow;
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

export function GiftsForm({ action, gifts: savedGifts, flow }: Props) {
  const [state, submit, isPending] = useSaveAction(action, flow);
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
      className="mt-6 max-w-2xl space-y-5"
    >
      <ol className="space-y-5 empty:hidden">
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
            <li key={gift.id} className={`${cardClass} space-y-5`}>
              <h2 className={cardTitleClass}>Amplop {index + 1}</h2>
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
              <ItemButtons
                itemName={`amplop ${index + 1}`}
                onMoveUp={index > 0 ? () => moveUp(index) : undefined}
                onRemove={() =>
                  change(gifts.filter(({ id }) => id !== gift.id))
                }
              />
            </li>
          );
        })}
      </ol>

      {gifts.length < giftLimits.count ? (
        <AddButton onClick={() => change([...gifts, createGift()])}>
          Tambah Amplop
        </AddButton>
      ) : (
        <p className="text-invits-redup">
          Paling banyak {giftLimits.count} amplop.
        </p>
      )}

      <SaveBar
        state={state}
        isPending={isPending}
        isDirty={isDirty}
        label="Simpan Perubahan"
        flow={flow}
      />
    </form>
  );
}
