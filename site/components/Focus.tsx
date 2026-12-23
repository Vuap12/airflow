"use client";

import { DataFlow } from "@/components/arc/data-flow/data-flow";
import { Glyph } from "@/components/app/Glyph";
import { pathOf } from "@/lib/links";
import type { Lang } from "@/lib/copy";
import type { BuildWords, FocusWords } from "@/lib/words";

const STOPPED_SHARE = 0.2;

/** Why Airflow exists: the work between a sentence and a click. */
export function Focus({ words, build, lang }: { words: FocusWords; build: BuildWords; lang: Lang }) {
  const [act, check, stop] = words.outcomes;
  return (
    <>
      <h2 id="focus-title">
        <span className="line" data-build="type" data-label={build.title}>{words.title[0]}</span>
        <br />
        <span className="line" data-build="type" data-label={build.title}>{words.title[1]}</span>
      </h2>
      <p className="focus-body">{words.body}</p>
      <div className="pipeline" data-build="place" data-label={build.diagram}>
        <DataFlow
          accent="var(--orange-deep)"
          label={words.diagram}
          sources={words.sources}
          core={{ label: "Airflow", detail: words.core, countLabel: "" }}
          destinations={[
            { ...act, icon: <Glyph name="pointer" /> },
            { ...check, icon: <Glyph name="check" /> },
            { ...stop, icon: <Glyph name="failure" />, share: STOPPED_SHARE },
          ]}
        />
      </div>
      <div className="pillars">
        {words.pillars.map((pillar) => (
          <article key={pillar.title} data-build="place" data-label={build.text}>
            <h3>{pillar.title}</h3>
            <p>{pillar.body}</p>
          </article>
        ))}
      </div>
      <a className="more" href={pathOf("benchmarks", lang)}>{words.more} <span aria-hidden="true">→</span></a>
    </>
  );
}
