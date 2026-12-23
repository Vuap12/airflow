"use client";

import { SiteFooter } from "@/components/arc/blocks/site-footer/site-footer";
import { Cloud } from "@/components/Cloud";
import type { Lang } from "@/lib/copy";
import { pathOf, MAKER_URL, REPO_URL, type Route } from "@/lib/links";
import type { Words } from "@/lib/words";

const COPYRIGHT_YEAR = 2026;

/** The closing row, with the other language and the documents. */
export function Foot({ words, lang, route }: { words: Words["foot"]; lang: Lang; route: Route }) {
  return (
    <SiteFooter
      variant="minimal"
      brand={{ name: "Airflow", mark: <Cloud className="foot-cloud" /> }}
      tagline={words.license}
      columns={[]}
      legal={[]}
      socials={[{ label: words.made, href: MAKER_URL, external: true }]}
      newsletter={null}
      status={null}
      year={COPYRIGHT_YEAR}
      links={[
        { label: words.otherLanguage, href: pathOf(route, lang === "en" ? "es" : "en") },
        { label: words.numbers, href: pathOf("benchmarks", lang) },
        { label: "GitHub", href: REPO_URL },
      ]}
    />
  );
}
