import { useEffect, useRef, useState } from "react";
import type { Music } from "@/types/invitation";

/** Musik latar yang berhenti saat tamu pindah aplikasi, tab, atau halaman. */
export function useBackgroundMusic(music: Music | undefined) {
  const audioRef = useRef<HTMLAudioElement>(null);
  /** Pilihan tamu, terpisah dari jeda otomatis saat halaman tersembunyi. */
  const isWanted = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const startAt = music?.startAt ?? 0;

  function play() {
    isWanted.current = true;
    // Bila browser menolak, undangan tetap terbuka dan tombol musik tetap ada.
    audioRef.current?.play().catch(() => {});
  }

  function toggle() {
    if (audioRef.current?.paused) {
      play();
    } else {
      isWanted.current = false;
      audioRef.current?.pause();
    }
  }

  function goToStart() {
    const audio = audioRef.current;
    if (!audio || !startAt) return;
    // Lagu yang ternyata lebih pendek diputar dari awal.
    audio.currentTime = startAt < audio.duration - 1 ? startAt : 0;
  }

  useEffect(() => {
    const audio = audioRef.current;

    function resume() {
      if (isWanted.current && !document.hidden) audio?.play().catch(() => {});
    }
    function handleVisibility() {
      if (document.hidden) audio?.pause();
      else resume();
    }

    // Next.js menyimpan halaman yang ditinggalkan di latar, lengkap dengan
    // musiknya. Jadi musik dijeda saat halaman ditinggalkan, lalu dilanjutkan
    // saat tamu kembali.
    resume();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      audio?.pause();
    };
  }, []);

  return {
    audioProps: {
      ref: audioRef,
      // "#t=" membuat browser langsung mengunduh dari bagian itu.
      src: startAt ? `${music?.url}#t=${startAt}` : music?.url,
      preload: "none",
      // Bawaan browser selalu mengulang dari detik 0, jadi lagu yang punya
      // titik mulai diulang sendiri di onEnded.
      loop: !startAt,
      onLoadedMetadata: goToStart,
      onEnded: () => {
        goToStart();
        if (isWanted.current && !document.hidden) play();
      },
      onPlay: () => setIsPlaying(true),
      onPause: () => setIsPlaying(false),
    },
    isPlaying,
    play,
    toggle,
  };
}
