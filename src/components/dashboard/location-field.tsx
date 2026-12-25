"use client";

import dynamic from "next/dynamic";
import { useId, useMemo, useState } from "react";
import { inputClass, textLinkClass } from "@/components/form-styles";
import {
  eventLimits,
  type MapPin,
  parsePinUrl,
  toPinUrl,
} from "@/lib/event-input";
import { type Place, searchPlaces } from "@/lib/map-provider";
import { TextField } from "./text-field";

const LocationMap = dynamic(() => import("./location-map"), {
  ssr: false,
  loading: () => (
    <p role="status" className="h-80">
      Memuat peta…
    </p>
  ),
});

type Mode = "pin" | "link";

type Props = {
  mapsUrl: string;
  onChange: (mapsUrl: string) => void;
  /** Nama tempat atau alamat, untuk mengisi kotak pencarian */
  suggestedQuery: string;
};

export function LocationField({ mapsUrl, onChange, suggestedQuery }: Props) {
  const name = useId();
  const [mode, setMode] = useState<Mode>(
    mapsUrl && !parsePinUrl(mapsUrl) ? "link" : "pin",
  );
  // Isian pilihan yang satunya disimpan, supaya kembali saat dipilih lagi.
  const [otherUrl, setOtherUrl] = useState("");

  function changeMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setOtherUrl(mapsUrl);
    onChange(otherUrl);
  }

  return (
    <fieldset>
      <legend className="font-medium">Lokasi di peta (tidak wajib)</legend>
      <div className="mt-1.5 divide-y divide-stone-300 rounded-lg border border-stone-400 bg-white">
        {(
          [
            ["pin", "Pilih di peta"],
            ["link", "Tempel link Google Maps"],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="flex min-h-12 items-center gap-3 px-3.5">
            <input
              type="radio"
              name={name}
              checked={mode === value}
              onChange={() => changeMode(value)}
              className="size-5 accent-minimalis-sage"
            />
            {label}
          </label>
        ))}
      </div>
      <div className="mt-4">
        {mode === "pin" ? (
          <PinPicker
            mapsUrl={mapsUrl}
            onChange={onChange}
            suggestedQuery={suggestedQuery}
          />
        ) : (
          <TextField
            label="Link Google Maps"
            placeholder="https://maps.app.goo.gl/…"
            hint="Di Google Maps, buka tempatnya, tekan Bagikan, lalu salin linknya."
            isPlain
            maxLength={eventLimits.mapsUrl}
            value={mapsUrl}
            onChange={onChange}
          />
        )}
      </div>
      {!mapsUrl && (
        <p className="mt-2 text-sm text-stone-600">
          Kalau kosong, peta dicari dari nama tempat dan alamat.
        </p>
      )}
    </fieldset>
  );
}

const outlineButtonClass =
  "min-h-12 rounded-lg border border-minimalis-sage px-5 font-semibold text-minimalis-sage disabled:opacity-60";

function PinPicker({ mapsUrl, onChange, suggestedQuery }: Props) {
  const queryId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [typedQuery, setTypedQuery] = useState<string | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [message, setMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [focusKey, setFocusKey] = useState(0);

  const pin = useMemo(() => parsePinUrl(mapsUrl), [mapsUrl]);
  const query = typedQuery ?? suggestedQuery;

  async function search() {
    if (isSearching || !query.trim()) return;
    setIsSearching(true);
    setPlaces([]);
    setMessage("");
    // Tombolnya terkunci minimal 1 detik, sesuai batas OpenStreetMap.
    const pause = new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      const found = await searchPlaces(query.trim());
      setPlaces(found);
      setMessage(
        found.length > 0
          ? "Pilih hasil yang paling dekat, lalu geser pin kalau perlu."
          : "Tidak ditemukan. Coba nama jalan, kelurahan, atau kota, lalu geser pin.",
      );
    } catch {
      setMessage(
        "Pencarian sedang tidak bisa dipakai. Geser peta sendiri, atau tempel link Google Maps.",
      );
    }
    await pause;
    setIsSearching(false);
  }

  function pick(next: MapPin) {
    onChange(toPinUrl(next));
  }

  const status = pin && (
    <div className="flex flex-wrap items-center gap-x-6">
      <p role="status">Titik sudah dipilih.</p>
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener"
        className={textLinkClass}
      >
        Cek di Google Maps
      </a>
      <button
        type="button"
        onClick={() => onChange("")}
        className={`${textLinkClass} text-red-800`}
      >
        Hapus titik
      </button>
    </div>
  );

  if (!isOpen) {
    return (
      <>
        {status}
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`${outlineButtonClass} w-full sm:w-auto`}
        >
          {pin ? "Ubah Titik" : "Buka Peta"}
        </button>
      </>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor={queryId} className="font-medium">
          Cari tempat atau alamat
        </label>
        <div className="flex items-end gap-3">
          <input
            id={queryId}
            enterKeyHint="search"
            maxLength={200}
            value={query}
            onChange={(event) => setTypedQuery(event.target.value)}
            onKeyDown={(event) => {
              // Enter mencari tempat, bukan menyimpan formulir acara.
              if (event.key === "Enter") {
                event.preventDefault();
                search();
              }
            }}
            className={`${inputClass} min-w-0 flex-1`}
          />
          <button
            type="button"
            onClick={search}
            disabled={isSearching || !query.trim()}
            className={outlineButtonClass}
          >
            Cari
          </button>
        </div>
      </div>
      <p role="status" className="text-sm text-stone-600 empty:hidden">
        {isSearching && !message ? "Mencari…" : message}
      </p>
      {places.length > 0 && (
        <ul className="divide-y divide-stone-300 rounded-lg border border-stone-400 bg-white">
          {places.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => {
                  pick(place.pin);
                  setFocusKey(focusKey + 1);
                  setPlaces([]);
                  setMessage("Geser pin kalau titiknya belum tepat.");
                }}
                className="min-h-12 w-full px-3.5 py-2 text-left text-sm"
              >
                {place.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <LocationMap pin={pin} focusKey={focusKey} onPick={pick} />
      {status || (
        <p className="text-sm text-stone-600">
          Perbesar peta, lalu ketuk tempat acaranya.
        </p>
      )}
    </div>
  );
}
