"use client";

import { useId, useState, type ReactNode } from "react";
import { Switch } from "@/components/arc/switch/switch";

type RowProps = { title: string; hint?: string; children: ReactNode };

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section>
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}

export function Row({ title, hint, children }: RowProps) {
  return (
    <div className="set-row">
      <div><span>{title}</span>{hint && <small key={hint}>{hint}</small>}</div>
      {children}
    </div>
  );
}

/** A row whose control is a switch, on unless told otherwise. */
export function Flip({ title, hint, isOn = true }: { title: string; hint?: string; isOn?: boolean }) {
  return <Row title={title} hint={hint}><Switch aria-label={title} defaultChecked={isOn} /></Row>;
}

export function Menu({ label, options, chosen, onChoose }: { label: string; options: string[]; chosen?: number; onChoose?: (index: number) => void }) {
  const id = useId();
  const [own, setOwn] = useState(0);
  return (
    <select
      id={id}
      className="set-menu"
      aria-label={label}
      value={chosen ?? own}
      onChange={(event) => {
        setOwn(Number(event.target.value));
        onChoose?.(Number(event.target.value));
      }}
    >
      {options.map((option, index) => <option key={option} value={index}>{option}</option>)}
    </select>
  );
}

export function Pill({ tone, children }: { tone: "good" | "using" | "quiet"; children: ReactNode }) {
  return <span className="set-pill" data-tone={tone}>{children}</span>;
}
