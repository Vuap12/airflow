"use client";

import { useState } from "react";
import { Glyph } from "@/components/app/Glyph";
import { Panel, type PanelDoor } from "@/components/app/Panel";
import { Switch } from "@/components/arc/switch/switch";
import type { PanelWords, ShowWords } from "@/lib/words";

/** Turn the cloud on and off, and see what leaves the Mac each way. */
export function Leaving({ words, panel, open }: { words: ShowWords["leaving"]; panel: PanelWords; open: (door: PanelDoor) => void }) {
  const [hasPlanner, setHasPlanner] = useState(false);
  const [hasConversation, setHasConversation] = useState(false);
  const isLocal = !hasPlanner && !hasConversation;
  const voice = hasConversation ? words.audio : hasPlanner ? words.text : words.stays;
  const view = isLocal ? words.stays : words.picture;
  const rows = [{ title: words.voice, state: voice }, { title: words.window, state: view }];

  return (
    <Panel words={panel} open={open} subtitle={isLocal ? words.local : words.cloud}>
      <div className="panel-card leaving" aria-live="polite">
        {rows.map((row) => (
          <p key={row.title} data-leaves={row.state !== words.stays}>
            <span>{row.title}</span>
            <b key={row.state}><Glyph name={row.state === words.stays ? "lock" : "cloud"} />{row.state}</b>
          </p>
        ))}
      </div>
      <div className="panel-row">
        <span id="show-planner">{words.planner}</span>
        <Switch aria-labelledby="show-planner" checked={hasPlanner} onCheckedChange={setHasPlanner} />
      </div>
      <div className="panel-row">
        <span id="show-conversation">{words.conversation}</span>
        <Switch aria-labelledby="show-conversation" checked={hasConversation} onCheckedChange={setHasConversation} />
      </div>
    </Panel>
  );
}
