"use client";

import { AnimatedCounter } from "@/components/arc/animated-counter/animated-counter";
import { REPO_URL } from "@/lib/links";

/** The way to the code, with how many people starred it. */
export function Stars({ count, label }: { count: number | null; label: string }) {
  return (
    <a className="stars" href={REPO_URL} aria-label={count === null ? "GitHub" : `GitHub, ${count} ${label}`}>
      <svg viewBox="0 0 16 16" width="17" height="17" fill="currentColor" aria-hidden="true">
        <path d="M8 .2a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5 0-.5 0-.5.8.1 1.2.9 1.2.9.7 1.2 1.9.9 2.4.7 0-.6.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1 0-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.500 7.500 0 0 1 4 0c1.500-1 2.200-.8 2.200-.8.400 1.100.100 1.900 0 2.100.500.600.800 1.300.800 2.100 0 3.100-1.900 3.800-3.600 4 .3.2.6.7.6 1.500v2.200c0 .2.1.5.6.4A8 8 0 0 0 8 .2" />
      </svg>
      {count !== null && (
        <>
          <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true">
            <path d="M8 1.200l2.100 4.300 4.700.700-3.400 3.300.8 4.700L8 12l-4.200 2.200.8-4.700L1.200 6.200l4.700-.7z" />
          </svg>
          <AnimatedCounter value={count} animateOnView />
        </>
      )}
    </a>
  );
}
