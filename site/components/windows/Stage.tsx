"use client";

import { useEffect, useState } from "react";
import { Bubble } from "@/components/app/Bubble";
import { Glyph, type GlyphName } from "@/components/app/Glyph";
import { Cloud } from "@/components/Cloud";
import type { TourWords } from "@/lib/tourwords";

export type StageProps = { step: number; words: TourWords; granted: number[]; allow: (index: number) => void; isHolding: boolean; hold: (isDown: boolean) => void; isDone: boolean; answer: "sent" | "skipped" | null; reply: (choice: "sent" | "skipped") => void; pressEscape: () => void };

const PERMISSION_ICONS: GlyphName[] = ["microphone", "pointer", "keyboard", "display"];
const WORD_MS = 230;

/** The words of a request, arriving one at a time while the key is held. */
function Heard({ text }: { text: string }) {
  const words = text.split(" ");
  const [count, setCount] = useState(1);
  useEffect(() => {
    const turn = window.setInterval(() => setCount((now) => Math.min(now + 1, words.length)), WORD_MS);
    return () => window.clearInterval(turn);
  }, [words.length]);
  return <Bubble state="listening">{words.slice(0, count).map((word) => <span key={word} className="spoken">{word} </span>)}</Bubble>;
}

function Key({ glyph, props }: { glyph: string; props: StageProps }) {
  const { isDone, isHolding, hold, pressEscape, step } = props;
  const isEscape = step === 4;
  return (
    <button
      type="button"
      className="tour-key"
      data-invites={!isDone && !isHolding}
      data-down={isHolding}
      onPointerDown={() => !isEscape && hold(true)}
      onPointerUp={() => hold(false)}
      onPointerLeave={() => hold(false)}
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => isEscape && pressEscape()}
    >
      {glyph}
    </button>
  );
}

function Page({ words, kind, isOpen }: { words: TourWords; kind: "wiki" | "mail"; isOpen: boolean }) {
  return (
    <div className="tour-page">
      <span>{kind === "wiki" && !isOpen ? words.blank : words.address}</span>
      {kind === "wiki" && isOpen ? <div className="tour-wiki"><b>Wikipedia</b>{words.encyclopedia}</div> : <div>{kind === "mail" && <p>{words.recipient}</p>}<i /><i /><i /></div>}
      {kind === "mail" && <b className="tour-send" data-aimed={!isOpen}>{words.send}</b>}
    </div>
  );
}

function Permissions({ words, granted, allow }: StageProps) {
  return (
    <div className="tour-permissions">
      {words.permissions.map((permission, index) => (
        <div key={permission.title}>
          <Glyph name={PERMISSION_ICONS[index]} />
          <p><b>{permission.title}</b>{permission.purpose}</p>
          {granted.includes(index) ? <span className="set-pill" data-tone="good">{words.granted}</span> : <button type="button" className="set-button" onClick={() => allow(index)}>{words.allow}</button>}
        </div>
      ))}
    </div>
  );
}

function Speaker({ step, words, isHolding, isDone, answer, reply }: StageProps) {
  if (isHolding && step < 4) return <Heard text={step === 1 ? words.hello : words.wiki} />;
  if (step === 1) return <Bubble state={isDone ? "done" : "rest"}>{isDone ? words.heard : words.rest}</Bubble>;
  if (step === 2) return <Bubble state={isDone ? "done" : "rest"}>{isDone ? words.opened : words.say}</Bubble>;
  if (step === 3 && answer) return <Bubble state="done">{words[answer]}</Bubble>;
  if (step === 3) {
    return (
      <div className="tour-question">
        <b>{words.sendMail}</b><p>{words.sendDetail}</p>
        <button type="button" data-primary onClick={() => reply("sent")}>{words.trySend}</button><button type="button" onClick={() => reply("skipped")}>{words.skip}</button>
      </div>
    );
  }
  if (step === 4) return isDone ? <Bubble state="stopped">{words.stopped}</Bubble> : <Bubble state="acting" count={words.count}>{words.sorting}</Bubble>;
  return step === 5 ? <Bubble state="rest">{words.rest}</Bubble> : null;
}

/** The left side of the guide: what there is to try in each step. */
export function Stage(props: StageProps) {
  const { step, words, isHolding, isDone } = props;
  const holdHint = isHolding ? words.release : isDone ? words.again : step === 1 ? words.hold : words.holdSay;
  return (
    <div className="tour-stage">
      <div className="tour-scene" key={step}>
        {step === 0 && <Permissions {...props} />}
        {step === 1 && <><Key glyph="⌥ option" props={props} /><small>{holdHint}</small></>}
        {step === 2 && <><Page words={words} kind="wiki" isOpen={isDone || isHolding} /><div className="tour-beside"><Key glyph="⌥ option" props={props} /><small>{holdHint}</small></div></>}
        {step === 3 && <Page words={words} kind="mail" isOpen={isDone} />}
        {step === 4 && <><Key glyph="esc" props={props} /><small>{isDone ? words.always : words.twice}</small></>}
        {step === 5 && <><Cloud className="tour-cloud" /><small>{words.lives}</small></>}
      </div>
      <div className="tour-speaker"><Speaker {...props} /></div>
    </div>
  );
}
