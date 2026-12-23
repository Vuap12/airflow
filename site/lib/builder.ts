export type BuildKind = "type" | "place" | "drag";
type Point = { x: number; y: number };
type Box = Point & { width: number; height: number };
export type Tools = { sheet: HTMLElement; pointer: HTMLElement; ring: HTMLElement; say: (label: string | null, left: number) => void };

const GLIDE_MS = 170;
const PLACE_MS = 260;
const DRAG_MS = 340;
const TYPE_MS_PER_PIXEL = 0.5;
const LONGEST_TYPE_MS = 260;
const HURRY_ABOVE = 3;
const HURRY = 0.7;
const CLICK_MS = 80;
const RING_ROOM = 8;
const SEEN_SHARE = 0.2;
const GRIP = 0.12;
const DRAG_FROM: Point = { x: 190, y: 120 };
const GLIDE = "cubic-bezier(0.3, 0.7, 0.2, 1)";
const SETTLE = "cubic-bezier(0.16, 1, 0.3, 1)";

function kindOf(element: HTMLElement): BuildKind {
  const kind = element.dataset.build;
  return kind === "type" || kind === "drag" ? kind : "place";
}

/** Builds what is waiting on the page as it comes into view, one piece at a time, with the pointer of the app. */
export function startBuilding({ sheet, pointer, ring, say }: Tools): () => void {
  const waiting: HTMLElement[] = [];
  const stop = new AbortController();
  let at: Point = { x: sheet.clientWidth * 0.8, y: window.scrollY + window.innerHeight * 0.75 };
  let isWorking = false;

  const boxOf = (element: HTMLElement): Box => {
    const box = element.getBoundingClientRect();
    const origin = sheet.getBoundingClientRect();
    return { x: box.left - origin.left, y: box.top - origin.top, width: box.width, height: box.height };
  };

  const run = async (element: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions): Promise<void> => {
    const animation = element.animate(frames, { fill: "both", ...options });
    stop.signal.addEventListener("abort", () => animation.cancel(), { once: true });
    await animation.finished.catch(() => undefined);
    animation.cancel();
  };

  const move = (to: Point, duration: number, easing = GLIDE): Promise<void> => {
    const from = at;
    at = to;
    pointer.style.transform = `translate(${to.x}px, ${to.y}px)`;
    return run(pointer, [{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: pointer.style.transform }], { duration, easing });
  };

  const outline = (box: Box, duration: number): void => {
    ring.style.cssText = `left:${box.x - RING_ROOM}px;top:${box.y - RING_ROOM}px;width:${box.width + 2 * RING_ROOM}px;height:${box.height + 2 * RING_ROOM}px`;
    ring.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration });
  };

  const write = async (element: HTMLElement, box: Box, pace: number): Promise<void> => {
    const duration = Math.min(LONGEST_TYPE_MS, box.width * TYPE_MS_PER_PIXEL) * pace;
    await move({ x: box.x, y: box.y + box.height * 0.7 }, GLIDE_MS * pace);
    element.dataset.built = "";
    await Promise.all([
      run(element, [{ clipPath: "inset(-20% 100% -20% -2%)" }, { clipPath: "inset(-20% -2% -20% -2%)" }], { duration, easing: "linear" }),
      move({ x: box.x + box.width, y: box.y + box.height * 0.7 }, duration, "linear"),
    ]);
  };

  const place = async (element: HTMLElement, box: Box, pace: number): Promise<void> => {
    await move({ x: box.x + box.width / 2, y: box.y + Math.min(box.height / 2, window.innerHeight / 3) }, GLIDE_MS * pace);
    pointer.dataset.pressed = "";
    outline(box, 2 * PLACE_MS);
    element.dataset.built = "";
    void run(element, [{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { duration: PLACE_MS, easing: SETTLE });
    await move(at, CLICK_MS);
    delete pointer.dataset.pressed;
  };

  const drag = async (element: HTMLElement, box: Box, pace: number): Promise<void> => {
    const grip = { x: box.x + box.width * GRIP, y: box.y + 10 };
    await move({ x: grip.x + DRAG_FROM.x, y: grip.y + DRAG_FROM.y }, GLIDE_MS * pace);
    pointer.dataset.pressed = "";
    element.dataset.built = "";
    await Promise.all([
      run(element, [{ opacity: 0, translate: `${DRAG_FROM.x}px ${DRAG_FROM.y}px` }, { opacity: 1, offset: 0.3 }, { opacity: 1, translate: "0 0" }], { duration: DRAG_MS * pace, easing: GLIDE }),
      move(grip, DRAG_MS * pace),
    ]);
    delete pointer.dataset.pressed;
    outline(box, PLACE_MS);
  };

  const builders: Record<BuildKind, typeof write> = { type: write, place, drag };

  const work = async (): Promise<void> => {
    if (isWorking || !waiting.length) return;
    isWorking = true;
    pointer.dataset.shown = "";

    while (waiting.length && !stop.signal.aborted) {
      waiting.sort((one, other) => (one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      const element = waiting.shift();
      if (!element) break;
      if (element.getBoundingClientRect().bottom < 0) {
        element.dataset.built = "";
        continue;
      }

      say(element.dataset.label ?? null, waiting.length);
      await builders[kindOf(element)](element, boxOf(element), waiting.length > HURRY_ABOVE ? HURRY : 1);
    }

    isWorking = false;
    delete pointer.dataset.shown;
    if (!stop.signal.aborted) say(null, 0);
  };

  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !(target instanceof HTMLElement)) continue;
      watcher.unobserve(target);
      waiting.push(target);
    }
    void work();
  }, { threshold: SEEN_SHARE });

  sheet.querySelectorAll<HTMLElement>("[data-build]:not([data-built])").forEach((element) => watcher.observe(element));

  return () => {
    stop.abort();
    watcher.disconnect();
    waiting.forEach((element) => (element.dataset.built = ""));
  };
}
