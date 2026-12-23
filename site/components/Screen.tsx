"use client";

import { useEffect, useState } from "react";
import { Bubble } from "@/components/app/Bubble";
import { Glyph } from "@/components/app/Glyph";
import { Panel, StepsCard } from "@/components/app/Panel";
import { Cloud } from "@/components/Cloud";
import type { PanelWords, Script } from "@/lib/words";

const STEP_MS = 310;
const WRITING_STEPS = 5;
const DONE_STEPS = 9;
const RAIN = [22, 34, 82, 74, 48];

type Moment = { step: number; browser: boolean; weather: boolean; notes: boolean; note: string; done: number };

function useSteps(count: number): number {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const stillness = window.matchMedia("(prefers-reduced-motion: reduce)");
    const turn = window.setInterval(() => {
      setStep((now) => (stillness.matches ? count - 1 : (now + 1) % count));
    }, STEP_MS);
    return () => window.clearInterval(turn);
  }, [count]);

  return step;
}

function momentAt(step: number, script: Script): Moment {
  const line = script.notes.line;
  const written = Math.max(0, step - script.spoken.length) / WRITING_STEPS;
  const [browser, weather, notes] = [script.opensBrowserAt, script.showsWeatherAt, script.opensNotesAt].map((at) => step >= at);
  const note = line.slice(0, Math.round(Math.min(1, written) * line.length));
  return { step, browser, weather, notes, note, done: Number(browser) + Number(weather) + Number(note === line) };
}

function Lights() {
  return <span className="lights"><i /><i /><i /></span>;
}

function Weather({ script, isFound }: { script: Script; isFound: boolean }) {
  const { browser } = script;
  return (
    <div className="weather" data-found={isFound}>
      <p>{browser.place}</p>
      <strong>{browser.degrees}</strong>
      <p>{browser.day} · {browser.forecast}</p>
      <div className="rain">
        {browser.hours.map((hour, index) => (
          <span key={hour}><i style={{ height: `${RAIN[index]}%` }} />{hour}</span>
        ))}
      </div>
    </div>
  );
}

function Speech({ script, moment }: { script: Script; moment: Moment }) {
  const { step, note } = moment;
  const spoken = script.spoken.length;
  if (step === 0) return <Bubble state="rest">{script.bubble.rest}</Bubble>;

  if (step <= spoken) {
    return (
      <Bubble state="listening">
        {script.spoken.slice(0, step).map((word, index) => <span key={index} className="spoken">{word} </span>)}
      </Bubble>
    );
  }

  if (note !== script.notes.line) return <Bubble state="acting" count={script.bubble.count}>{script.bubble.acting}</Bubble>;
  return <Bubble state="done">{script.bubble.done}</Bubble>;
}

/** A Mac with Airflow on it, acting out one sentence while it is still being said. */
export function Screen({ script, panel }: { script: Script; panel: PanelWords }) {
  const moment = momentAt(useSteps(script.spoken.length + WRITING_STEPS + DONE_STEPS), script);
  const { browser, weather, notes, note, done } = moment;
  const app = notes ? script.notes : script.browser;
  const total = script.steps.length;
  const target = notes ? "note" : browser ? (weather ? "none" : "address") : "none";

  return (
    <div className="device" role="img" aria-label={script.label} data-part="screen">
      <div className="desktop" data-target={target} aria-hidden="true">
        <div className="menubar">
          <strong>{browser ? app.app : "Finder"}</strong>
          {script.menus.map((title) => <span key={title}>{title}</span>)}
          <Cloud className="menubar-cloud" />
          <span>{script.clock}</span>
        </div>
        <div className="window browser" data-open={browser}>
          <div className="toolbar"><Lights /><span className="address">{weather ? script.browser.address : ""}</span></div>
          <Weather script={script} isFound={weather} />
        </div>
        <div className="window notes-app" data-open={notes}>
          <div className="toolbar"><Lights /><span>{script.notes.app}</span></div>
          <div className="note"><strong>{script.notes.title}</strong><p>{note}<i /></p></div>
        </div>
        <span className="ring" />
        <Glyph name="cursor" className="agent-cursor" />
        <div className="opened-panel" data-open={browser}>
          <Panel words={panel} subtitle={done === total ? panel.ready : `${panel.workingIn} ${app.app} · ${done + 1} ${panel.of} ${total}`}>
            <StepsCard request={script.request} steps={script.steps} done={done} />
            <p className="panel-watch"><Glyph name="eye" />{panel.watching}</p>
            <div className="panel-actions" data-off={done === total}><span className="panel-stop">{panel.stop}</span><span className="panel-caption">{panel.stopHint}</span></div>
          </Panel>
        </div>
        <div className="caption"><Speech script={script} moment={moment} /></div>
      </div>
    </div>
  );
}
