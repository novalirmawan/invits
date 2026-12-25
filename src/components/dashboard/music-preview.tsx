"use client";

import { useEffect, useRef } from "react";

type Props = { title: string; url: string };

export function MusicPreview({ title, url }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);

  // Next.js menyimpan halaman yang ditinggalkan di latar, jadi suaranya
  // harus dihentikan sendiri.
  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  return (
    <audio
      ref={audioRef}
      src={url}
      controls
      preload="none"
      aria-label={`Dengarkan ${title}`}
      className="mt-3 w-full"
    />
  );
}
