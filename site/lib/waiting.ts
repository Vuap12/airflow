const GIVE_UP_MS = 5000;

/** Runs before the first paint: hides what the pointer is going to build, unless motion is unwelcome or nobody comes to build it. */
export const WAIT_FOR_BUILDER = `(function(){var r=document.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;r.dataset.building=setTimeout(function(){delete r.dataset.building},${GIVE_UP_MS})})()`;
