type PaintedName = "tower" | "bank" | "drift-a" | "drift-b" | "drift-c";

function Piece({ source, className }: { source: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- the static export has no image optimizer
  return <img src={`/sky/${source}.webp`} alt="" className={`painted ${className}`} draggable={false} loading={source.startsWith("night") ? "lazy" : undefined} />;
}

/** One of the painted pieces of the sky, by day and by moonlight. */
export function Painted({ name, className }: { name: PaintedName; className: string }) {
  return (
    <>
      <Piece source={name} className={`${className} by-day`} />
      <Piece source={`night/${name}`} className={`${className} by-night`} />
    </>
  );
}
