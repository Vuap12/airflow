"use client";

import { useEffect, useState } from "react";
import { Solid } from "@/components/Solid";
import { WEATHERS } from "@/lib/solids/weather";

/** The cloud. Each touch spins it into another kind of weather, and the sky goes along. */
export function Mascot({ label }: { label: string }) {
  const [touches, setTouches] = useState(0);
  const weather = WEATHERS[touches % WEATHERS.length];

  useEffect(() => {
    document.documentElement.dataset.weather = weather;
    return () => {
      delete document.documentElement.dataset.weather;
    };
  }, [weather]);

  return (
    <button type="button" className="mascot-body" aria-label={label} onClick={() => setTouches(touches + 1)}>
      <Solid shape="cloud" weather={weather} turns={touches} />
    </button>
  );
}
