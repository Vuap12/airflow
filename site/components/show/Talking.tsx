"use client";

import { useEffect, useState } from "react";
import { Bubble } from "@/components/app/Bubble";
import { Panel, StepsCard, type PanelDoor } from "@/components/app/Panel";
import type { PanelWords, ShowWords } from "@/lib/words";

const WORD_MS = 300;
const REST_STEPS = 9;

/** Pick something to say and watch the steps get done while it is still being said. */
export function Talking({ words, panel, open }: { words: ShowWords["talking"]; panel: PanelWords; open: (door: PanelDoor) => void }) {
  const [{ chosen, step }, setTurn] = useState({ chosen: 0, step: 0 });
  const request = words.requests[chosen];
  const spoken = request.said.split(" ");
  const last = spoken.length + REST_STEPS;
  const done = request.steps.filter((item) => step >= item.at).length;
  const isFinished = done === request.steps.length;

  useEffect(() => {
    const turn = window.setInterval(() => {
      setTurn((now) => (now.step < last ? { ...now, step: now.step + 1 } : { chosen: (now.chosen + 1) % words.requests.length, step: 0 }));
    }, WORD_MS);
    return () => window.clearInterval(turn);
  }, [last, words.requests.length]);

  return (
    <>
      <Panel words={panel} open={open} subtitle={isFinished ? panel.ready : `${request.app} · ${done + 1} ${panel.of} ${request.steps.length}`}>
        <StepsCard request={request.said} steps={request.steps.map((item) => item.name)} done={done} />
      </Panel>
      <div className="show-bubble">
        {step > spoken.length && isFinished
          ? <Bubble state="done">{words.done}</Bubble>
          : <Bubble state="listening">{spoken.slice(0, Math.max(1, step)).map((word, index) => <span key={`${chosen}-${index}`} className="spoken">{word} </span>)}</Bubble>}
      </div>
      <div className="show-choices">
        {words.requests.map((item, index) => (
          <button key={item.said} type="button" className="chip" aria-pressed={index === chosen} onClick={() => setTurn({ chosen: index, step: 0 })}>{item.short}</button>
        ))}
      </div>
    </>
  );
}
