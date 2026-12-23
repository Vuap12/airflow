/** The gradient of the mark, which every flat cloud of the page points to. */
export function Ink() {
  return (
    <svg width="0" height="0" className="ink-defs" aria-hidden="true">
      <linearGradient id="cloud-fill" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" className="cloud-a" />
        <stop offset="0.55" className="cloud-b" />
        <stop offset="1" className="cloud-c" />
      </linearGradient>
    </svg>
  );
}
