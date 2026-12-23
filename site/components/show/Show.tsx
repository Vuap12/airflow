"use client";

import { useState } from "react";
import type { PanelDoor } from "@/components/app/Panel";
import { Gone } from "@/components/show/Gone";
import { Leaving } from "@/components/show/Leaving";
import { Stopping } from "@/components/show/Stopping";
import { Talking } from "@/components/show/Talking";
import { Solid } from "@/components/Solid";
import { Settings } from "@/components/windows/Settings";
import { Tour } from "@/components/windows/Tour";
import type { Lang } from "@/lib/copy";
import type { Words } from "@/lib/words";

/** Three things to know, each with something to try beside it. */
export function Show({ words, lang }: { words: Pick<Words, "features" | "panel" | "show" | "build">; lang: Lang }) {
  const [open, setOpen] = useState(0);
  const [door, setDoor] = useState<PanelDoor | null>(null);
  const isGone = door === "quit";
  const { features, panel, show, build } = words;
  const pick = (index: number): void => {
    setOpen(index);
    setDoor(null);
  };
  const move = (key: string): void => {
    const step = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    const next = (open + step + features.length) % features.length;
    pick(next);
    document.getElementById(`show-tab-${next}`)?.focus();
  };

  return (
    <div className="show">
      <div className="features" role="tablist" aria-orientation="vertical">
        {features.map((feature, index) => (
          <button
            key={feature.title}
            id={`show-tab-${index}`}
            type="button"
            role="tab"
            className="feature"
            data-build="place"
            data-label={build.piece}
            aria-selected={index === open}
            aria-controls="show-stage"
            tabIndex={index === open ? 0 : -1}
            onClick={() => pick(index)}
            onKeyDown={(event) => move(event.key)}
          >
            <Solid shape={feature.shape} glyph={feature.glyph} />
            <span><strong>{feature.title}</strong>{feature.body}</span>
          </button>
        ))}
      </div>
      <div data-build="drag" data-label={build.window}>
        <div className="show-stage" id="show-stage" role="tabpanel" aria-labelledby={`show-tab-${open}`} key={isGone ? "gone" : open}>
          {isGone && <Gone words={show.gone} comeBack={() => setDoor(null)} />}
          {!isGone && open === 0 && <Talking words={show.talking} panel={panel} open={setDoor} />}
          {!isGone && open === 1 && <Leaving words={show.leaving} panel={panel} open={setDoor} />}
          {!isGone && open === 2 && <Stopping words={show.stopping} panel={panel} open={setDoor} />}
        </div>
      </div>
      {door === "settings" && <Settings lang={lang} onClose={() => setDoor(null)} />}
      {door === "tour" && <Tour lang={lang} onClose={() => setDoor(null)} />}
    </div>
  );
}
