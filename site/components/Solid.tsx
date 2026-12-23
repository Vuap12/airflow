"use client";

import { useEffect, useRef } from "react";
import type { Weather } from "@/lib/solids/weather";
import { mount, wake, type Pose, type Shape, type Solid as Drawn } from "@/lib/solids/renderer";

const RESTS: Record<Shape, Pose> = {
  cloud: { yaw: -0.3, pitch: 0.12 },
  key: { yaw: -0.42, pitch: -0.62 },
  cursor: { yaw: 0.5, pitch: 0.12 },
  lock: { yaw: -0.48, pitch: 0.16 },
};

type SolidProps = { shape: Shape; glyph?: string; isPressed?: boolean; weather?: Weather; turns?: number; className?: string };

/** A three dimensional object that leans toward the pointer; `glyph` is what a key has engraved. */
export function Solid({ shape, glyph = "", isPressed = false, weather = "calm", turns = 0, className }: SolidProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawn = useRef<Drawn | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    drawn.current = { canvas: canvas.current, shape, glyph, rest: RESTS[shape], isPressed: false, press: 0, weather: "calm", sky: { sun: 0, rain: 0, storm: 0 }, turns: 0, turned: 0, turnSpeed: 0, isVisible: false };
    return mount(drawn.current) ?? undefined;
  }, [glyph, shape]);

  useEffect(() => {
    if (!drawn.current) return;
    drawn.current.isPressed = isPressed;
    drawn.current.weather = weather;
    drawn.current.turns = turns;
    wake();
  }, [isPressed, turns, weather]);

  return <canvas ref={canvas} className={className ? `solid ${className}` : "solid"} aria-hidden="true" />;
}
