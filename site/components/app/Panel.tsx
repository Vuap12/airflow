import type { ReactNode } from "react";
import { Glyph } from "@/components/app/Glyph";
import { Cloud } from "@/components/Cloud";
import type { PanelWords } from "@/lib/words";

export type PanelDoor = "settings" | "tour" | "quit";
const DOORS: PanelDoor[] = ["settings", "tour", "quit"];

/** The panel that opens from the menu bar: its header, what is going on and the footer. */
export function Panel({ words, subtitle, open, children }: { words: PanelWords; subtitle: string; open?: (door: PanelDoor) => void; children: ReactNode }) {
  return (
    <div className="panel">
      <div className="panel-header">
        <Cloud className="panel-cloud" />
        <div>
          <strong>Airflow</strong>
          <span>{subtitle}</span>
        </div>
      </div>
      {children}
      <div className="panel-footer">
        {words.footer.map((title, index) => (open ? <button key={title} type="button" onClick={() => open(DOORS[index])}>{title}</button> : <span key={title}>{title}</span>))}
      </div>
    </div>
  );
}

/** The request with its steps: done ones checked, the current one in orange. */
export function StepsCard({ request, steps, done }: { request: string; steps: string[]; done: number }) {
  return (
    <div className="panel-card">
      <p className="panel-quote">«{request}»</p>
      {steps.map((step, index) => (
        <p key={step} className="panel-step" data-step={index < done ? "done" : index === done ? "current" : "pending"}>
          {index < done ? <Glyph name="check" /> : <b>{index + 1}</b>}
          {step}
        </p>
      ))}
    </div>
  );
}
