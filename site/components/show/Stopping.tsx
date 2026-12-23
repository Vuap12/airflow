"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bubble } from "@/components/app/Bubble";
import { Panel, type PanelDoor } from "@/components/app/Panel";
import { Button } from "@/components/arc/button/button";
import { Solid } from "@/components/Solid";
import type { PanelWords, ShowWords } from "@/lib/words";

const FILES = 40;
const MOVE_MS = 420;
const TWICE_WITHIN_MS = 900;
const KEY_DOWN_MS = 130;

/** A task that goes on until Escape is pressed twice, on the keyboard or on the key drawn here. */
export function Stopping({ words, panel, open }: { words: ShowWords["stopping"]; panel: PanelWords; open: (door: PanelDoor) => void }) {
  const [moved, setMoved] = useState(3);
  const [isStopped, setIsStopped] = useState(false);
  const [isDown, setIsDown] = useState(false);
  const lastPress = useRef(0);

  useEffect(() => {
    if (isStopped) return;
    const turn = window.setInterval(() => setMoved((now) => (now < FILES ? now + 1 : 1)), MOVE_MS);
    return () => window.clearInterval(turn);
  }, [isStopped]);

  const press = useCallback((at: number): void => {
    const isSecond = at - lastPress.current < TWICE_WITHIN_MS;
    lastPress.current = at;
    setIsDown(true);
    window.setTimeout(() => setIsDown(false), KEY_DOWN_MS);
    if (isSecond) setIsStopped(true);
  }, []);

  useEffect(() => {
    const listen = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !event.repeat) press(event.timeStamp);
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [press]);

  return (
    <>
      <Panel words={panel} open={open} subtitle={isStopped ? words.stopped : words.working}>
        <div className="panel-card">
          <p className="panel-quote">«{words.request}»</p>
          <span className="progress"><i style={{ width: `${(moved / FILES) * 100}%` }} /></span>
          <p className="panel-caption">{moved} {panel.of} {FILES}</p>
        </div>
        {isStopped && <Button variant="secondary" size="sm" onClick={() => setIsStopped(false)}>{words.again}</Button>}
      </Panel>
      <button type="button" className="escape" aria-label={words.press} onClick={(event) => press(event.timeStamp)}>
        <Solid shape="key" glyph="esc" isPressed={isDown} />
      </button>
      <div className="show-bubble">
        <Bubble state={isStopped ? "stopped" : "acting"}>{isStopped ? words.stopped : words.press}</Bubble>
      </div>
    </>
  );
}
