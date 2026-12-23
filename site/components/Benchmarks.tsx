import { AnimatedCounter } from "@/components/arc/animated-counter/animated-counter";
import { Bars } from "@/components/Bars";
import { Builder } from "@/components/Builder";
import { Mascot } from "@/components/eggs/Mascot";
import { Moon } from "@/components/eggs/Moon";
import { Clip } from "@/components/Clip";
import { Download } from "@/components/Download";
import { Foot } from "@/components/Foot";
import { Ink } from "@/components/Ink";
import { Matrix } from "@/components/Matrix";
import { Nav } from "@/components/Nav";
import { Painted } from "@/components/Painted";
import { BENCH_WORDS } from "@/lib/benchwords";
import { COPY, type Lang } from "@/lib/copy";
import { NUMBERS_URL } from "@/lib/links";
import { WORDS } from "@/lib/words";

const LOCALES: Record<Lang, string> = { en: "en-US", es: "es-AR" };

const MODEL_NAMES = { deepseek: "DeepSeek V4.1 Flash", mistral: "Mistral 5 Flash" };

function ModelLogo({ model }: { model: keyof typeof MODEL_NAMES }) {
  // eslint-disable-next-line @next/next/no-img-element -- the static export has no image optimizer
  return <img src={`/models/${model}.webp`} alt="" width={16} height={16} />;
}

export function Benchmarks({ lang }: { lang: Lang }) {
  const words = BENCH_WORDS[lang];
  const site = WORDS[lang];
  const notes = COPY[lang].bench;
  return (
    <div className="sheet">
      <Ink />
      <Builder done={site.build.done} />
      <header className="hero">
        <div className="sky" aria-hidden="true">
          <span className="stars-far" />
          <Painted name="drift-b" className="drift-far" />
          <Painted name="drift-a" className="drift-near" />
          <Painted name="tower" className="tower" />
        </div>
        <Moon label={site.eggs.moon} />
        <Nav words={site.nav} lang={lang} route="benchmarks" />
        <div className="pitch">
          <h1><span className="line" data-build="type" data-label={site.build.title}>{words.title}</span></h1>
          <p className="summary" data-build="place" data-label={site.build.text}>{words.summary}</p>
        </div>
        <figure className="stage-front film">
          <div className="device" data-build="drag" data-label={site.build.window}>
            <video controls playsInline preload="none" poster={`/clips/voice.${lang}.webp`} width={1280} height={720} aria-label={words.film.label}>
              <source src={`/clips/voice.${lang}.mp4`} type="video/mp4" />
            </video>
          </div>
          <div className="mascot"><Mascot label={site.eggs.cloud} /></div>
        </figure>
        <Painted name="bank" className="bank" />
      </header>

      <main>
        <section className="talk numbers" aria-labelledby="live-title">
          <p className="film-note">{words.film.note}</p>
          <dl className="figures">
            {words.figures.map((figure) => (
              <div key={figure.label}>
                <dt>{figure.label}</dt>
                <dd><AnimatedCounter value={figure.count} decimals={figure.decimals} suffix={figure.suffix} locale={LOCALES[lang]} animateOnView /></dd>
                <dd className="figure-note">{figure.note}</dd>
              </div>
            ))}
          </dl>
          <h2 id="live-title">{words.live.title}</h2>
          <p className="talk-body">{words.live.body}</p>
          <div className="sheet-of-paper" data-build="place" data-label={site.build.diagram}><Matrix words={words.matrix} lang={lang} /></div>
          <details className="fine">
            <summary>{words.live.short} <b>{words.live.how}</b></summary>
            <p>{notes.launch}</p>
          </details>
        </section>

        <section className="how recordings" aria-labelledby="clips-title">
          <Painted name="bank" className="bank bank-above" />
          <h2 id="clips-title">{words.clips.title}</h2>
          <p className="talk-body">{words.clips.body}</p>
          <div className="reel">
            {words.clips.all.map((clip) => (
              <figure key={clip.name} data-build="place" data-label={site.build.piece}>
                <Clip name={clip.name} label={clip.title} words={words.clips} />
                <figcaption>
                  <strong>{clip.title}</strong>
                  <span>{clip.body}</span>
                  <small>
                    {clip.model && <><ModelLogo model={clip.model} /> {MODEL_NAMES[clip.model]} · </>}
                    {clip.run}
                  </small>
                </figcaption>
              </figure>
            ))}
          </div>
          <Painted name="bank" className="bank" />
        </section>

        <section className="get" aria-labelledby="suites-title">
          <h2 id="suites-title">{words.suites.title}</h2>
          <div className="sheet-of-paper"><Bars lang={lang} /></div>
          <a className="more" href={NUMBERS_URL}>{words.suites.more} <span aria-hidden="true">→</span></a>
          <Download words={site.download} />
        </section>
      </main>
      <div className="foot" data-part="footer">
        <Foot words={site.foot} lang={lang} route="benchmarks" />
      </div>
    </div>
  );
}
