"use client";

import { useRef, useState } from "react";
import { Cloud } from "@/components/Cloud";
import { Frame } from "@/components/windows/Frame";
import { Stage } from "@/components/windows/Stage";
import type { Lang } from "@/lib/copy";
import { TOUR_WORDS } from "@/lib/tourwords";

const PERMISSIONS = 0;
const HOLD_STEPS = [1, 2];
const DIRECT_ACTIONS = 3;
const STOP = 4;
const READY = 5;
const NEEDED_PERMISSIONS = [0, 1, 2];
const TWICE_WITHIN_MS = 900;
const PROGRESS = [12, 30, 52, 74, 91, 100];

function isHoldKey(event: KeyboardEvent): boolean {
  return event.code === "AltRight" || event.code === "Space";
}

/** The first launch guide of the app, step by step, to try without installing it. */
export function Tour({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const words = TOUR_WORDS[lang];
  const [step, setStep] = useState(PERMISSIONS);
  const [granted, setGranted] = useState<number[]>([]);
  const [finished, setFinished] = useState<number[]>([]);
  const [isHolding, setIsHolding] = useState(false);
  const [answer, setAnswer] = useState<"sent" | "skipped" | null>(null);
  const lastEscape = useRef(0);
  const isDone = step === PERMISSIONS ? NEEDED_PERMISSIONS.every((index) => granted.includes(index)) : finished.includes(step);
  const finish = (): void => setFinished((now) => [...now, step]);

  const hold = (isDown: boolean): void => {
    if (isHolding && !isDown) finish();
    setIsHolding(isDown);
  };
  const pressEscape = (): void => {
    const now = performance.now();
    if (now - lastEscape.current < TWICE_WITHIN_MS) finish();
    lastEscape.current = now;
  };
  const listen = (event: KeyboardEvent): void => {
    const isDown = event.type === "keydown";
    if (step === STOP && event.key === "Escape") {
      event.preventDefault();
      if (isDown && !event.repeat) pressEscape();
    }
    if (HOLD_STEPS.includes(step) && isHoldKey(event)) {
      event.preventDefault();
      if (!event.repeat) hold(isDown);
    }
  };
  const move = (by: number): void => {
    setIsHolding(false);
    setStep(step + by);
  };

  return (
    <Frame label={words.label} closeLabel={words.close} className="tour" onClose={onClose} onKey={listen}>
      <div className="tour-top">
        <Stage
          step={step} words={words} granted={granted} isHolding={isHolding} hold={hold} isDone={isDone} answer={answer} pressEscape={pressEscape}
          allow={(index) => setGranted([...granted, index])}
          reply={(choice) => {
            setAnswer(choice);
            setFinished([...finished, DIRECT_ACTIONS]);
          }}
        />
        <div className="tour-panel">
          <span className="set-brand"><Cloud />Airflow</span>
          <h2>{words.steps[step].title}</h2>
          <p>{words.steps[step].body}</p>
          <ol>{words.steps.map((item, index) => <li key={item.name} data-state={index === step ? "current" : index < step ? "past" : "next"}>{item.name}</li>)}</ol>
          <div className="tour-moves">
            {step > PERMISSIONS && <button type="button" onClick={() => move(-1)}>{words.back}</button>}
            {step < READY
              ? <button type="button" className="set-button" data-primary={isDone || undefined} onClick={() => move(1)}>{isDone ? words.next : words.skip}</button>
              : <button type="button" className="set-button" data-primary onClick={(event) => event.currentTarget.closest("dialog")?.close()}>{words.start}</button>}
          </div>
        </div>
      </div>
      <div className="tour-strip"><span>{step === READY ? words.verified : `${words.fetching} · ${PROGRESS[step]} %`}</span><i><b style={{ width: `${PROGRESS[step]}%` }} /></i></div>
    </Frame>
  );
}
