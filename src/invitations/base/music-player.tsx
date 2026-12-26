"use client";

import { useEffect, useRef, useState } from "react";
import { OPEN_EVENT } from "./envelope-shell";

export function MusicPlayer({
  url,
  playLabel,
  pauseLabel,
}: {
  url: string;
  playLabel: string;
  pauseLabel: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const element = audio.current;
    // Si el navegador no la deja sonar, queda el botón.
    const play = () => void element?.play().catch(() => {});
    const stopWhenHidden = () => {
      if (document.hidden) element?.pause();
    };
    window.addEventListener(OPEN_EVENT, play);
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => {
      window.removeEventListener(OPEN_EVENT, play);
      document.removeEventListener("visibilitychange", stopWhenHidden);
      element?.pause();
    };
  }, []);

  const label = isPlaying ? pauseLabel : playLabel;

  return (
    <>
      <audio
        ref={audio}
        src={url}
        loop
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => {
          if (isPlaying) audio.current?.pause();
          else void audio.current?.play().catch(() => {});
        }}
        className="fixed right-4 bottom-4 z-30 grid size-12 cursor-pointer place-items-center rounded-full bg-(--inv-accent) text-(--inv-on-accent) shadow-lg ring-1 ring-(--inv-on-accent)/50"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
          {isPlaying ? (
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          ) : (
            <path d="M9 17.5V5.2l11-2v11.9a3 3 0 1 1-1.8-2.7V7.2L10.800 8.500v9a3 3 0 1 1-1.8-2.700z" />
          )}
        </svg>
      </button>
    </>
  );
}
