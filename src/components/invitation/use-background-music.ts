import { useEffect, useRef, useState } from "react";

/** Musik latar yang berhenti saat tamu pindah aplikasi atau tab. */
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
    function handleVisibility() {
      if (document.hidden) {
        audioRef.current?.pause();
      } else if (isWanted.current) {
        audioRef.current?.play().catch(() => {});
      }
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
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
