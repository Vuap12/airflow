export const REBUILD = "airflow:rebuild";

const LONGEST_FALL_MS = 1500;
const LONGEST_WAIT_MS = 260;
const ON_THE_FLOOR_MS = 350;

/** Let go of every built piece on the screen, and ask for the page to be built again. False when motion is unwelcome. */
export function fall(): boolean {
  if (!("building" in document.documentElement.dataset)) return false;

  const pieces = Array.from(document.querySelectorAll<HTMLElement>("[data-build][data-built]"));
  const drops = pieces.map((piece) => {
    const isSeen = piece.getBoundingClientRect().bottom > 0 && piece.getBoundingClientRect().top < window.innerHeight;
    if (!isSeen) return null;
    const turn = (Math.random() - 0.5) * 70;
    return piece.animate(
      [{ translate: "0 0", rotate: "0deg" }, { translate: `${turn}px ${window.innerHeight * 1.2}px`, rotate: `${turn}deg` }],
      { duration: LONGEST_FALL_MS * (0.6 + Math.random() * 0.4), delay: Math.random() * LONGEST_WAIT_MS, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "forwards" },
    );
  });

  window.setTimeout(() => {
    pieces.forEach((piece) => delete piece.dataset.built);
    drops.forEach((drop) => drop?.cancel());
    window.dispatchEvent(new Event(REBUILD));
  }, LONGEST_FALL_MS + LONGEST_WAIT_MS + ON_THE_FLOOR_MS);
  return true;
}
