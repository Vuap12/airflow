import type { Lang } from "@/lib/copy";
import { LIVE_TASKS, type LiveTask, type Try } from "@/lib/livetasks";
import type { MatrixWords } from "@/lib/benchwords";
import { CHOICES, formatCount } from "@/lib/numbers";

function Cell({ attempt, words }: { attempt: Try; words: MatrixWords }) {
  if ("note" in attempt) return <td data-passed={false}><span className="try">{words[attempt.note]}</span></td>;

  const outcome = attempt.passed ? words.passed : words.failed;
  return (
    <td data-passed={attempt.passed} title={`${outcome} · ${attempt.seconds} s · US$ ${attempt.dollars}`}>
      <span className="try"><i aria-hidden="true">{attempt.passed ? "✓" : "✕"}</i><span className="read-only">{outcome}, </span>{attempt.seconds} s</span>
    </td>
  );
}

function Rows({ kind, title, words, lang }: { kind: LiveTask["kind"]; title: string; words: MatrixWords; lang: Lang }) {
  return (
    <tbody>
      <tr className="matrix-kind"><th colSpan={5} scope="rowgroup">{title}</th></tr>
      {LIVE_TASKS.filter((task) => task.kind === kind).map((task) => (
        <tr key={task.name.en}>
          <th scope="row">{task.name[lang]}</th>
          {task.tries.map((attempt, pass) => <Cell key={pass} attempt={attempt} words={words} />)}
        </tr>
      ))}
    </tbody>
  );
}

/** Every try of the fifteen live tasks, one column for each full pass. */
export function Matrix({ words, lang }: { words: MatrixWords; lang: Lang }) {
  const passes = CHOICES.find((choice) => choice.id === "live")?.rows ?? [];
  return (
    <table className="matrix">
      <caption className="read-only">{words.caption}</caption>
      <thead>
        <tr>
          <th scope="col">{words.task}</th>
          {passes.map((pass, index) => <th key={pass.id} scope="col" data-short={index + 1}>{words.pass} {index + 1}</th>)}
        </tr>
      </thead>
      <Rows kind="web" title={words.web} words={words} lang={lang} />
      <Rows kind="game" title={words.games} words={words} lang={lang} />
      <tfoot>
        <tr>
          <th scope="row">{words.total}</th>
          {passes.map((pass) => <td key={pass.id}>{formatCount(pass)}</td>)}
        </tr>
      </tfoot>
    </table>
  );
}
