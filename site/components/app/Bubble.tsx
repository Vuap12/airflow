import type { ReactNode } from "react";
import { Glyph } from "@/components/app/Glyph";
import { Cloud } from "@/components/Cloud";

export type BubbleState = "rest" | "listening" | "acting" | "done" | "stopped" | "failure";

function Mark({ state }: { state: BubbleState }) {
  if (state === "rest") return <Cloud className="bubble-cloud" />;
  if (state === "listening") return null;
  if (state === "acting") return <Glyph name="pointer" />;
  if (state === "stopped") return <Glyph name="stop" />;
  return <Glyph name={state === "done" ? "check" : "failure"} />;
}

/** The bubble Airflow shows at the bottom of the screen; `count` is its place in the plan. */
export function Bubble({ state, count, children }: { state: BubbleState; count?: string; children: ReactNode }) {
  return (
    <div className="bubble" data-state={state}>
      {state === "listening" && <span className="aura" aria-hidden="true" />}
      <Mark state={state} />
      <div className="bubble-words">{children}</div>
      {count && <span className="bubble-count">{count}</span>}
    </div>
  );
}
