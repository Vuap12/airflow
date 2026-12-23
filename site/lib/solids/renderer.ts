import { FRAGMENT, VERTEX } from "@/lib/solids/shader";
import { SKIES, type Sky, type Weather } from "@/lib/solids/weather";

export type Shape = "cloud" | "key" | "cursor" | "lock";
export type Pose = { yaw: number; pitch: number };
export type Solid = { canvas: HTMLCanvasElement; shape: Shape; rest: Pose; glyph: string; isPressed: boolean; press: number; weather: Weather; sky: Sky; turns: number; turned: number; turnSpeed: number; isVisible: boolean };

type Gear = { gl: WebGL2RenderingContext; at: (name: string) => WebGLUniformLocation | null; glyphs: Map<string, WebGLTexture | null> };
type Tones = { colors: number[][]; night: number };

const SHAPE_NUMBERS: Record<Shape, number> = { cloud: 0, key: 1, cursor: 2, lock: 3 };
const TONE_VARIABLES = ["--cloud-a", "--cloud-b", "--cloud-c"];
const TONE_UNIFORMS = ["toneA", "toneB", "toneC"];
const GLYPH_SIZE = 512;
const MOST_PIXEL_RATIO = 2;
const EASING = 0.07;
const PRESS_EASING = 0.24;
const WEATHER_EASING = 0.075;
const SPRING_PULL = 0.014;
const SPRING_KEEP = 0.86;
const FULL_TURN = Math.PI * 2;
const SHRINK_WHILE_TURNING = 0.24;

const solids = new Set<Solid>();
const pointer = { x: 0, y: 0 };
const leaning = { x: 0, y: 0 };
let gear: Gear | null | undefined;
let tones: Tones | null = null;
let frame = 0;

function compile(gl: WebGL2RenderingContext, kind: number, source: string): WebGLShader | null {
  const shader = gl.createShader(kind);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
  return shader;
}

function build(): Gear | null {
  const gl = document.createElement("canvas").getContext("webgl2", { premultipliedAlpha: true, antialias: false });
  const program = gl?.createProgram();
  const vertex = gl && compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = gl && compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!gl || !program || !vertex || !fragment) return null;

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string): WebGLUniformLocation | null => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name) ?? null;
  };
  return { gl, at, glyphs: new Map() };
}

function engrave({ gl, glyphs }: Gear, text: string): WebGLTexture | null {
  const kept = glyphs.get(text);
  if (kept !== undefined) return kept;

  const plate = document.createElement("canvas");
  plate.width = plate.height = GLYPH_SIZE;
  const context = plate.getContext("2d");
  if (context) {
    context.font = `600 ${text.length > 1 ? 176 : 300}px Figtree, system-ui, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, GLYPH_SIZE / 2, GLYPH_SIZE / 2 + 12);
  }

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  glyphs.set(text, texture);
  return texture;
}

function readTones(): Tones {
  const style = getComputedStyle(document.documentElement);
  const colors = TONE_VARIABLES.map((name) => {
    const hex = style.getPropertyValue(name).trim().replace("#", "");
    return [0, 2, 4].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  });
  return { colors, night: document.documentElement.dataset.theme === "dark" ? 1 : 0 };
}

function fit(solid: Solid): boolean {
  const ratio = Math.min(window.devicePixelRatio, MOST_PIXEL_RATIO);
  const width = Math.round(solid.canvas.clientWidth * ratio);
  const height = Math.round(solid.canvas.clientHeight * ratio);
  if (!width || !height) return false;

  if (solid.canvas.width !== width) solid.canvas.width = width;
  if (solid.canvas.height !== height) solid.canvas.height = height;
  return true;
}

function draw(tools: Gear, solid: Solid, seconds: number): void {
  if (!fit(solid)) return;

  const { gl, at } = tools;
  const { width, height } = solid.canvas;
  if (gl.canvas.width < width) gl.canvas.width = width;
  if (gl.canvas.height < height) gl.canvas.height = height;
  const { colors, night } = (tones ??= readTones());

  gl.viewport(0, 0, width, height);
  gl.uniform2f(at("size"), width, height);
  gl.uniform1i(at("shape"), SHAPE_NUMBERS[solid.shape]);
  gl.uniform1f(at("yaw"), solid.rest.yaw + solid.turned * FULL_TURN + Math.sin(seconds * 0.7) * 0.14 + leaning.x * 0.4);
  gl.uniform1f(at("pitch"), solid.rest.pitch + Math.cos(seconds * 0.55) * 0.07 + leaning.y * 0.28);
  gl.uniform1f(at("press"), solid.press);
  gl.uniform1f(at("lit_up"), solid.press);
  gl.uniform1f(at("night"), night);
  gl.uniform1f(at("time"), seconds);
  gl.uniform1f(at("sun"), solid.sky.sun);
  gl.uniform1f(at("rain"), solid.sky.rain);
  gl.uniform1f(at("storm"), solid.sky.storm);
  gl.uniform1f(at("puff"), 1 - SHRINK_WHILE_TURNING * Math.abs(Math.sin(((solid.turns - solid.turned) * FULL_TURN) / 2)));
  colors.forEach((color, index) => gl.uniform3f(at(TONE_UNIFORMS[index]), color[0], color[1], color[2]));
  gl.bindTexture(gl.TEXTURE_2D, engrave(tools, solid.glyph));
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  const context = solid.canvas.getContext("2d");
  context?.clearRect(0, 0, width, height);
  context?.drawImage(gl.canvas, 0, gl.canvas.height - height, width, height, 0, 0, width, height);
}

function prefersStillness(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** One step toward the weather asked for, with a spin that carries on a little past the end. */
function change(solid: Solid, isStill: boolean): void {
  const wanted = SKIES[solid.weather];
  const easing = isStill ? 1 : WEATHER_EASING;
  for (const part of ["sun", "rain", "storm"] as const) solid.sky[part] += (wanted[part] - solid.sky[part]) * easing;

  solid.turnSpeed = (solid.turnSpeed + (solid.turns - solid.turned) * SPRING_PULL) * SPRING_KEEP;
  solid.turned = isStill ? solid.turns : solid.turned + solid.turnSpeed;
}

function tick(now: number): void {
  frame = 0;
  if (!gear) return;

  const isStill = prefersStillness();
  leaning.x += (pointer.x - leaning.x) * EASING;
  leaning.y += (pointer.y - leaning.y) * EASING;

  for (const solid of solids) {
    if (!solid.isVisible) continue;
    const target = solid.isPressed ? 1 : 0;
    solid.press = isStill ? target : solid.press + (target - solid.press) * PRESS_EASING;
    change(solid, isStill);
    draw(gear, solid, isStill ? 0 : now / 1000);
  }

  if (!isStill) wake();
}

/** Ask for the next frame when something on screen can be drawn. */
export function wake(): void {
  if (frame || ![...solids].some((solid) => solid.isVisible)) return;
  frame = requestAnimationFrame(tick);
}

function lean(event: PointerEvent): void {
  if (prefersStillness()) return;
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
}

/** Draw a solid until the returned function is called; null when the browser has no WebGL 2. */
export function mount(solid: Solid): (() => void) | null {
  if (gear === undefined) gear = build();
  if (!gear) return null;

  const watcher = new IntersectionObserver(([entry]) => {
    solid.isVisible = entry.isIntersecting;
    wake();
  });
  const repaint = new MutationObserver(() => {
    tones = null;
    wake();
  });
  solids.add(solid);
  watcher.observe(solid.canvas);
  repaint.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-theme"] });
  window.addEventListener("pointermove", lean, { passive: true });
  window.addEventListener("resize", wake);

  return () => {
    solids.delete(solid);
    watcher.disconnect();
    repaint.disconnect();
    if (solids.size) return;
    window.removeEventListener("pointermove", lean);
    window.removeEventListener("resize", wake);
  };
}
