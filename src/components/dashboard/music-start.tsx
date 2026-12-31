"use client";

import { useEffect, useRef, useState } from "react";
import { inputClass, smallButtonClass } from "@/components/form-styles";
import { MAX_MUSIC_START } from "@/lib/custom-music";
import type { Music } from "@/types/invitation";

/** Lagu tidak boleh dimulai terlalu dekat dengan akhirnya. */
const MIN_REMAINING = 10;

type Props = {
  music: Music;
  /** Untuk perubahan lewat tombol, yang tidak terbaca oleh formulir */
  onPick: () => void;
};

/** Dengarkan lagu, lalu tentukan mulai dari menit dan detik ke berapa. */
export function MusicStart({ music, onPick }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [typed, setTyped] = useState(() => split(music.startAt ?? 0));
  const [duration, setDuration] = useState<number>();

  // Next.js menyimpan halaman yang ditinggalkan di latar, jadi suaranya
  // harus dihentikan sendiri.
  useEffect(() => {
    const audio = audioRef.current;
    // Panjang lagu bisa sudah terbaca sebelum halaman ini siap.
    if (audio?.duration) setDuration(audio.duration);
    return () => audio?.pause();
  }, []);

  const latest = duration
    ? Math.max(Math.floor(duration) - MIN_REMAINING, 0)
    : MAX_MUSIC_START;
  const wanted = Number(typed.minutes) * 60 + Number(typed.seconds);
  const startAt = Math.min(wanted, latest, MAX_MUSIC_START);
  const isTooLate = wanted > startAt;

  function listen() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = startAt;
    audio.play().catch(() => {});
  }

  function pickCurrent() {
    const seconds = Math.floor(audioRef.current?.currentTime ?? 0);
    setTyped(split(Math.min(seconds, latest)));
    onPick();
  }

  const field = (key: "minutes" | "seconds", label: string) => (
    <label className="w-20">
      <span className="text-sm">{label}</span>
      <input
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        value={typed[key]}
        onFocus={(event) => event.target.select()}
        onChange={(event) =>
          setTyped({ ...typed, [key]: event.target.value.replace(/\D/g, "") })
        }
        // "90 detik" dirapikan jadi 1 menit 30 detik.
        onBlur={() => setTyped(split(wanted))}
        className={`${inputClass} text-center tabular-nums`}
      />
    </label>
  );

  return (
    <>
      <audio
        ref={audioRef}
        src={music.url}
        controls
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        aria-label={`Dengarkan ${music.title}`}
        className="mt-3 w-full"
      />
      <input type="hidden" name="musicStart" value={startAt} />
      <fieldset className="mt-5 min-w-0">
        <legend className="font-semibold">Mulai lagu dari</legend>
        <p className="mt-1 text-sm text-invits-redup">
          Putar lagunya, lalu tekan <strong>Mulai dari Sini</strong> saat sampai
          di bagian yang Anda suka. Waktunya juga bisa diketik.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          {field("minutes", "Menit")}
          {field("seconds", "Detik")}
          <div className="flex flex-wrap gap-2 pb-0.5">
            <button
              type="button"
              onClick={pickCurrent}
              className={smallButtonClass}
            >
              Mulai dari Sini
            </button>
            <button type="button" onClick={listen} className={smallButtonClass}>
              Dengarkan
            </button>
          </div>
        </div>
        <p
          role="status"
          className={`mt-2 text-sm ${isTooLate ? "text-red-800" : "text-invits-redup"}`}
        >
          {isTooLate
            ? `Terlalu dekat dengan akhir lagu, jadi dimulai dari ${format(startAt)}.`
            : startAt > 0
              ? `Musik undangan dimulai dan diulang dari ${format(startAt)}.`
              : "Musik undangan dimulai dari awal lagu."}
        </p>
      </fieldset>
    </>
  );
}

function split(total: number) {
  return {
    minutes: String(Math.floor(total / 60)),
    seconds: String(total % 60).padStart(2, "0"),
  };
}

function format(total: number): string {
  const { minutes, seconds } = split(total);
  return `${minutes}:${seconds}`;
}
