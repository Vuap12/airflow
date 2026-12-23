"use client";

import { useState } from "react";
import { Glyph } from "@/components/app/Glyph";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Flip, Menu, Pill, Row, Section } from "@/components/windows/Parts";
import type { SettingsWords } from "@/lib/settingswords";

const ACT = 0;
const EVERY_TURN = 0;
const NEVER = 2;
const KEYED = [["openrouter", "OpenRouter"], ["claude", "Anthropic"], ["openai", "OpenAI"], ["gemini", "Gemini"], ["deepseek", "DeepSeek"], ["mistral", "Mistral"], ["groq", "Groq"], ["xai", "xAI"], ["cerebras", "Cerebras"]];
const LOCAL = [["ollama", "Ollama"], ["lmstudio", "LM Studio"], ["llamacpp", "llama.cpp"]];

export function General({ words }: { words: SettingsWords["general"] }) {
  const [call, setCall] = useState(words.calls[0]);
  return (
    <>
      <Section title={words.talk}>
        <div className="set-card">
          <Row {...words.language}><Menu label={words.language.title} options={words.languages} /></Row>
          <Row title={words.call}><SegmentedControl label={words.call} value={call} onValueChange={setCall} options={words.calls.map((option) => ({ value: option, label: option }))} /></Row>
          <Row {...words.key}><kbd>{words.keyButton}</kbd></Row>
        </div>
      </Section>
      <div className="set-card"><Flip title={words.login} /></div>
      <Section title={words.permissions}>
        <div className="set-card">
          {words.permissionNames.map((name) => <Row key={name} title={name}><Pill tone="good">{words.granted}</Pill></Row>)}
        </div>
      </Section>
    </>
  );
}

export function Behavior({ words }: { words: SettingsWords["behavior"] }) {
  const [mode, setMode] = useState(ACT);
  return (
    <>
      <Section title={words.mode}>
        <div className="set-choices">
          {words.modes.map((option, index) => (
            <button key={option.title} type="button" aria-pressed={index === mode} onClick={() => setMode(index)}><b>{option.title}</b>{option.hint}</button>
          ))}
        </div>
      </Section>
      {mode === ACT && <p className="set-notice">{words.warning}</p>}
      <Section title={words.working}>
        <div className="set-card"><Flip {...words.background} /><Flip {...words.targets} /></div>
      </Section>
      <Section title={words.replies}><div className="set-card"><Flip {...words.speak} isOn={false} /></div></Section>
    </>
  );
}

export function ScreenPage({ words, pictures, setPictures }: { words: SettingsWords["screen"]; pictures: number; setPictures: (index: number) => void }) {
  return (
    <>
      <Section title={words.sees}>
        <div className="set-card">
          <Row title={words.pictures} hint={words.choices[pictures].hint}><Menu label={words.pictures} options={words.choices.map((choice) => choice.title)} chosen={pictures} onChoose={setPictures} /></Row>
        </div>
      </Section>
      <Section title={words.checking}><div className="set-card"><Flip {...words.check} /></div></Section>
    </>
  );
}

export function Privacy({ words, pictures }: { words: SettingsWords["privacy"]; pictures: number }) {
  const [isCleared, setIsCleared] = useState(false);
  const leaving = pictures === NEVER ? words.leaving : [...words.leaving, words.pictures[pictures === EVERY_TURN ? 0 : 1]];
  return (
    <>
      <div className="set-summary">
        <div data-tone="leaves"><b>{words.leaves}</b>{leaving.map((line) => <p key={line}><i>→</i>{line}</p>)}</div>
        <div data-tone="stays"><b>{words.stays}</b>{words.staying.map((line) => <p key={line}><Glyph name="check" />{line}</p>)}</div>
      </div>
      <div className="set-card">
        <Row title={words.history.title} hint={isCleared ? words.cleared : words.history.hint}>
          <button type="button" className="set-button" onClick={() => setIsCleared(true)}>{words.clear}</button>
        </Row>
      </div>
    </>
  );
}

export function Providers({ words }: { words: SettingsWords["providers"] }) {
  const [using, setUsing] = useState("openrouter");
  const tiles = (list: string[][], idle: string) => (
    <div className="set-tiles">
      {list.map(([id, name]) => (
        <button key={id} type="button" aria-pressed={id === using} onClick={() => setUsing(id)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the static export has no image optimizer */}
          <img src={`/models/${id}.webp`} alt="" width={18} height={18} data-ink={["openai", "groq", "xai", "ollama", "openrouter"].includes(id)} />
          <span>{name}</span>
          <Pill tone={id === using ? "using" : "quiet"}>{id === using ? words.using : idle}</Pill>
        </button>
      ))}
    </div>
  );
  return (
    <>
      <Section title={words.keys}>{tiles(KEYED, words.without)}</Section>
      <Section title={words.local}>{tiles(LOCAL, words.closed)}</Section>
      <p className="set-note">{words.note}</p>
    </>
  );
}

export function Usage({ words }: { words: SettingsWords["usage"] }) {
  return (
    <>
      <p className="set-note">{words.sample}</p>
      <div className="set-figures">
        {words.tiles.map((tile) => <div key={tile.title}><span>{tile.title}</span><b>{tile.figure}</b><small>{tile.note}</small></div>)}
      </div>
      <Section title={words.who}>
        <div className="set-card">
          {words.shares.map((row) => <Row key={row.title} title={row.title}><span className="set-share"><i><b style={{ width: `${row.share}%` }} /></i>{row.share} %</span></Row>)}
        </div>
      </Section>
    </>
  );
}
