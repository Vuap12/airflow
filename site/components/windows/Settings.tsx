"use client";

import { useState, type ReactNode } from "react";
import { Glyph, type GlyphName } from "@/components/app/Glyph";
import { Cloud } from "@/components/Cloud";
import { Frame } from "@/components/windows/Frame";
import { Behavior, General, Privacy, Providers, ScreenPage, Usage } from "@/components/windows/Pages";
import type { Lang } from "@/lib/copy";
import { fold } from "@/lib/commands";
import { SETTINGS_WORDS, type PageId } from "@/lib/settingswords";

const ICONS: Record<PageId, GlyphName> = { general: "sliders", behavior: "cursor", screen: "display", privacy: "shield", providers: "plug", usage: "chart" };

/** The settings window of the app, with its pages to look around in. Nothing here is saved. */
export function Settings({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const words = SETTINGS_WORDS[lang];
  const [page, setPage] = useState<PageId>("general");
  const [search, setSearch] = useState("");
  const [pictures, setPictures] = useState(0);
  const matches = (id: PageId): boolean => fold(`${words.pages[id].title} ${words.pages[id].hint}`).includes(fold(search.trim()));
  const groups = words.groups.map((group) => ({ ...group, pages: group.pages.filter(matches) })).filter((group) => group.pages.length);

  const contents: Record<PageId, ReactNode> = {
    general: <General words={words.general} />,
    behavior: <Behavior words={words.behavior} />,
    screen: <ScreenPage words={words.screen} pictures={pictures} setPictures={setPictures} />,
    privacy: <Privacy words={words.privacy} pictures={pictures} />,
    providers: <Providers words={words.providers} />,
    usage: <Usage words={words.usage} />,
  };

  return (
    <Frame label={words.label} closeLabel={words.close} className="settings" onClose={onClose}>
      <nav className="set-side">
        <span className="set-brand"><Cloud />Airflow</span>
        <label className="set-search"><Glyph name="search" /><input value={search} placeholder={words.search} aria-label={words.search} onChange={(event) => setSearch(event.target.value)} /></label>
        {groups.map((group) => (
          <div key={group.title}>
            <small>{group.title}</small>
            {group.pages.map((id) => <button key={id} type="button" aria-current={id === page ? "page" : undefined} onClick={() => setPage(id)}><Glyph name={ICONS[id]} />{words.pages[id].title}</button>)}
          </div>
        ))}
        {!groups.length && <small>{words.nothing}</small>}
      </nav>
      <div className="set-page" key={page}>
        <h2>{words.pages[page].title}</h2>
        <p>{words.pages[page].hint}</p>
        {contents[page]}
      </div>
    </Frame>
  );
}
