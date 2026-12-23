import { COPY, type Lang } from "@/lib/copy";
import { CHOICES, formatCount, share } from "@/lib/numbers";

const PERCENT = 100;

/** The other suites as bars, each with how many tasks it completed. */
export function Bars({ lang }: { lang: Lang }) {
  const { tabs, rows, stamp } = COPY[lang].bench;
  return (
    <div className="bars">
      {CHOICES.filter((choice) => choice.id !== "live").map((choice) => (
        <section key={choice.id} aria-label={tabs[choice.id]}>
          <h3>{tabs[choice.id]} <small>{stamp[choice.stamp]}</small></h3>
          {choice.rows.map((row) => (
            <div key={row.id} className="bar-row" title={`${Math.round(share(row) * PERCENT)} %`}>
              <span>{rows[row.id]}</span>
              <span className="bar-track"><i style={{ width: `${share(row) * PERCENT}%` }} /></span>
              <b>{formatCount(row)}</b>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
