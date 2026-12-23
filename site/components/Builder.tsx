"use client";

import { useEffect, useRef, useState } from "react";
import { Bubble } from "@/components/app/Bubble";
import { Glyph } from "@/components/app/Glyph";
import { startBuilding } from "@/lib/builder";
import { fall, REBUILD } from "@/lib/fall";

const DONE_MS = 1500;
const SECRET = "freefall";

/** Airflow at work on this page: its pointer puts each piece in place as you get to it. */
export function Builder({ done }: { done: string }) {
  const pointer = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const sheet = pointer.current?.parentElement;
    if (!sheet || !pointer.current || !ring.current || !("building" in document.documentElement.dataset)) return;

    let rest = 0;
    window.clearTimeout(Number(document.documentElement.dataset.building));
    const tools = {
      sheet,
      pointer: pointer.current,
      ring: ring.current,
      say: (next: string | null) => {
        window.clearTimeout(rest);
        setIsDone(next === null);
        if (next !== null) return setLabel(next);
        rest = window.setTimeout(() => setLabel(null), DONE_MS);
      },
    };
    let stop = startBuilding(tools);
    let typed = "";
    const rebuild = (): void => {
      stop();
      stop = startBuilding(tools);
    };
    const listen = (event: KeyboardEvent): void => {
      if (event.target instanceof HTMLInputElement) return;
      typed = (typed + event.key.toLowerCase()).slice(-SECRET.length);
      if (typed === SECRET) fall();
    };
    window.addEventListener(REBUILD, rebuild);
    window.addEventListener("keydown", listen);
    return () => {
      window.removeEventListener(REBUILD, rebuild);
      window.removeEventListener("keydown", listen);
      window.clearTimeout(rest);
      stop();
    };
  }, []);

  return (
    <>
      <span ref={ring} className="builder-ring" aria-hidden="true" />
      <div ref={pointer} className="builder" aria-hidden="true">
        <Glyph name="cursor" />
        <span>Airflow</span>
      </div>
      <div className="builder-says" data-shown={label !== null} aria-hidden="true">
        {label !== null && <Bubble state={isDone ? "done" : "acting"}>{isDone ? done : label}</Bubble>}
      </div>
    </>
  );
}
