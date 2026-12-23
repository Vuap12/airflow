"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";

type FrameProps = { label: string; closeLabel: string; className: string; onClose: () => void; onKey?: (event: KeyboardEvent) => void; children: ReactNode };

/** Keys that also mean something to the page behind the window. */
const PAGE_KEYS = ["Escape", "AltRight"];

/** One of the app's windows over the page. Escape, the button and a press outside close it. */
export function Frame({ label, closeLabel, className, onClose, onKey, children }: FrameProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const listen = useEffectEvent((event: KeyboardEvent): void => {
    if (PAGE_KEYS.includes(event.code)) event.stopPropagation();
    onKey?.(event);
  });

  useEffect(() => {
    dialog.current?.showModal();
    dialog.current?.focus();
    const hear = (event: KeyboardEvent): void => listen(event);
    window.addEventListener("keydown", hear, true);
    window.addEventListener("keyup", hear, true);
    return () => {
      window.removeEventListener("keydown", hear, true);
      window.removeEventListener("keyup", hear, true);
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={`frame ${className}`}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
    >
      <div className="frame-glass">{children}</div>
      <button type="button" className="frame-close" aria-label={closeLabel} onClick={() => dialog.current?.close()}>✕</button>
    </dialog>
  );
}
