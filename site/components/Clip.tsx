"use client";

import { useEffect, useRef, useState } from "react";

const SEEN_ENOUGH = 0.6;

/** A silent recording that plays while it is on screen; a press holds it or lets it go on. */
export function Clip({ name, label, words }: { name: string; label: string; words: { play: string; pause: string } }) {
  const video = useRef<HTMLVideoElement>(null);
  const isHeld = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return element.pause();
      if (!isHeld.current) void element.play().catch(() => undefined);
    }, { threshold: SEEN_ENOUGH });
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  const toggle = (): void => {
    const element = video.current;
    if (!element) return;

    isHeld.current = !element.paused;
    if (element.paused) void element.play().catch(() => undefined);
    else element.pause();
  };

  return (
    <button type="button" className="clip" onClick={toggle} aria-label={`${isPlaying ? words.pause : words.play}: ${label}`} data-playing={isPlaying}>
      <video ref={video} muted loop playsInline preload="none" poster={`/clips/${name}.webp`} width={1280} height={720} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)}>
        <source src={`/clips/${name}.mp4`} type="video/mp4" />
      </video>
      <span className="clip-mark" aria-hidden="true" />
    </button>
  );
}
