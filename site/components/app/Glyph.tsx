import type { ReactNode } from "react";

export type GlyphName = "check" | "pointer" | "eye" | "failure" | "stop" | "lock" | "cloud" | "cursor" | "microphone" | "keyboard" | "display" | "shield" | "plug" | "chart" | "sliders" | "search";

const OUTLINES: Record<GlyphName, ReactNode> = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  pointer: <path d="M5 3l14 8-6 2-2 6z" />,
  eye: <><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></>,
  failure: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.5" /></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="2.5" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  cloud: <path d="M12 15V7M8.5 10L12 6.500 15.500 10M5 18.500h14" />,
  microphone: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
  keyboard: <><rect x="3" y="7" width="18" height="11" rx="2.5" /><path d="M7 11h.2M11 11h.2M15 11h.2M8 14.5h8" /></>,
  display: <><rect x="3.5" y="5" width="17" height="11.5" rx="2" /><path d="M9 20h6M12 16.500V20" /></>,
  shield: <path d="M12 3l7 3v5.500c0 4.500-3 7.600-7 9.500-4-1.900-7-5-7-9.500V6z" />,
  plug: <path d="M9 3v5M15 3v5M7 8h10v4a5 5 0 0 1-10 0zM12 17v4" />,
  chart: <path d="M5 20V10M10.500 20V5M16 20v-7M21 20H3" />,
  sliders: <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.500-4.500" /></>,
  cursor: <path d="M6 4l11 6.5-4.6 1.4 2.8 5-2 1.1-2.8-5L7 16.5z" />,
};

/** One of the app's own line drawings, on its 24 point grid. */
export function Glyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`glyph glyph-${name}${className ? ` ${className}` : ""}`} aria-hidden="true">
      {OUTLINES[name]}
    </svg>
  );
}
