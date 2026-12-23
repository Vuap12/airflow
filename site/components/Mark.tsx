import { SYSTEM_MARKS, type System } from "@/lib/marks";

/** The mark of an operating system, in the color of the text around it. */
export function Mark({ system }: { system: System }) {
  return <svg className="mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={SYSTEM_MARKS[system]} /></svg>;
}
