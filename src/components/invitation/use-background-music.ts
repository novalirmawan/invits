import { useEffect, useRef, useState } from "react";

/** Musik latar yang berhenti saat tamu pindah aplikasi, tab, atau halaman. */
export function useBackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  /** Pilihan tamu, terpisah dari jeda otomatis saat halaman tersembunyi. */
  const isWanted = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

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
      onPlay: () => setIsPlaying(true),
      onPause: () => setIsPlaying(false),
    },
    isPlaying,
    play,
    toggle,
  };
}
