import { WEATHER_SHAPES, WEATHER_SKIN } from "@/lib/solids/weather";

export const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const SHAPES = `
float blend(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float block(vec3 p, vec3 half_size, float radius) {
  vec3 q = abs(p) - half_size + radius;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - radius;
}

float cloud(vec3 p) {
  vec3 q = p * vec3(1.0, 1.0, 1.3);
  float left = length(q - vec3(-0.80, -0.27, 0.0)) - 0.63;
  float middle = length(q - vec3(-0.02, 0.18, 0.0)) - 0.86;
  float right = length(q - vec3(0.80, -0.20, 0.0)) - 0.70;
  vec3 low = q - vec3(clamp(q.x, -0.80, 0.80), -0.38, 0.0);
  float base = length(low) - 0.52;
  float body = blend(blend(blend(left, middle, 0.13), right, 0.13), base, 0.10);
  return -blend(-body, p.y + 0.86, 0.22) * 0.76;
}

float key(vec3 p) {
  p.z += press * 0.20;
  float slope = 1.0 + (p.z + 0.4) * 0.16;
  float cap = block(p * vec3(slope, slope, 1.0), vec3(1.05, 1.05, 0.42), 0.24);
  float dish = length(p - vec3(0.0, 0.0, 6.36)) - 6.0;
  return -blend(-cap, dish, 0.08) * 0.86;
}

float edge(vec2 p, vec2 a, vec2 b, inout float side) {
  vec2 e = b - a;
  vec2 w = p - a;
  vec2 nearest = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
  bvec3 crossing = bvec3(p.y >= a.y, p.y < b.y, e.x * w.y > e.y * w.x);
  if (all(crossing) || all(not(crossing))) side = -side;
  return dot(nearest, nearest);
}

float arrow(vec2 p) {
  vec2 v[7] = vec2[7](vec2(-0.62, 1.12), vec2(-0.62, -0.72), vec2(-0.20, -0.33), vec2(0.07, -1.00),
    vec2(0.38, -0.87), vec2(0.11, -0.22), vec2(0.68, -0.20));
  float side = 1.0;
  float nearest = 1e6;
  for (int i = 0; i < 7; i++) nearest = min(nearest, edge(p, v[i], v[(i + 6) % 7], side));
  return side * sqrt(nearest);
}

float cursor(vec3 p) {
  vec2 q = vec2(arrow(p.xy) - 0.02, abs(p.z) - 0.10);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - 0.15;
}

float shackle(vec3 p) {
  vec3 q = p - vec3(0.0, 0.42, 0.0);
  float ring = length(vec2(length(q.xy) - 0.52, q.z)) - 0.15;
  float legs = length(vec2(abs(q.x) - 0.52, q.z)) - 0.15;
  return q.y > 0.0 ? ring : max(legs, -q.y - 0.6);
}

float lock(vec3 p) {
  return min(block(p - vec3(0.0, -0.42, 0.0), vec3(0.95, 0.76, 0.42), 0.28), shackle(p));
}

${WEATHER_SHAPES}

float field(vec3 p) {
  if (shape == 0) return weather(p);
  if (shape == 1) return key(p);
  if (shape == 2) return cursor(p);
  return lock(p);
}`;

const LIGHT = `
vec3 normal(vec3 p) {
  vec2 e = vec2(0.002, -0.002);
  return normalize(e.xyy * field(p + e.xyy) + e.yyx * field(p + e.yyx) + e.yxy * field(p + e.yxy) + e.xxx * field(p + e.xxx));
}

float occlusion(vec3 p, vec3 n) {
  float shade = 0.0;
  for (int i = 1; i <= 4; i++) {
    float reach = 0.09 * float(i);
    shade += (reach - field(p + n * reach)) / exp2(float(i));
  }
  return clamp(1.0 - 1.7 * shade, 0.0, 1.0);
}

vec3 surroundings(vec3 d) {
  vec3 above = mix(vec3(0.93, 0.97, 1.0), vec3(0.42, 0.70, 0.95), smoothstep(0.1, 0.9, d.y));
  vec3 below = mix(vec3(0.93, 0.97, 1.0), vec3(0.72, 0.80, 0.92), smoothstep(0.0, -0.8, d.y));
  float window_light = smoothstep(0.80, 0.90, dot(d, normalize(vec3(-0.55, 0.72, 0.42))));
  return (d.y > 0.0 ? above : below) + window_light * 1.5;
}

vec3 brand(vec3 p) {
  float along = dot(p.xy, normalize(vec2(0.9, -0.62))) * 0.42 + 0.46;
  vec3 tone = mix(toneA, toneB, smoothstep(0.0, 0.52, along));
  return mix(tone, toneC, smoothstep(0.62, 1.0, along));
}

${WEATHER_SKIN}

vec4 surface(vec3 p, vec3 n) {
  if (shape == 0) return weather_skin(p);
  if (shape == 1) {
    float ink = n.z > 0.4 ? textureLod(glyph, p.xy / 1.7 + 0.5, max(log2(1024.0 / min(size.x, size.y)), 0.0)).a : 0.0;
    vec3 cap = mix(vec3(0.97, 0.98, 1.0), toneB, lit_up * 0.85);
    return vec4(mix(cap, mix(vec3(0.10, 0.13, 0.20), vec3(1.0), lit_up), ink), 0.28);
  }
  if (shape == 2) return vec4(mix(vec3(0.07, 0.08, 0.11), vec3(0.98), smoothstep(-0.03, -0.01, arrow(p.xy))), 0.40);
  if (shackle(p) < 0.01) return vec4(0.90, 0.94, 1.0, 0.65);
  float hole = min(length(p.xy - vec2(0.0, -0.32)) - 0.16, block(vec3(p.xy - vec2(0.0, -0.56), 0.0), vec3(0.065, 0.20, 1.0), 0.05));
  return vec4(mix(vec3(0.24, 0.10, 0.05), brand(p * 0.9), smoothstep(-0.01, 0.01, n.z > 0.5 ? hole : 1.0)), 0.45);
}`;

export const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float yaw, pitch, press, lit_up, night, time, sun, rain, storm, puff;
uniform int shape;
uniform vec3 toneA, toneB, toneC;
uniform sampler2D glyph;
out vec4 color;
${SHAPES}
${LIGHT}
void main() {
  vec2 screen = (gl_FragCoord.xy * 2.0 - vec2(size.x, 2.0 * size.y - size.x)) / size.x;
  float lens = shape == 0 ? 0.31 : 0.25;
  float cy = cos(yaw), sy = sin(yaw), cx = cos(pitch), sx = sin(pitch);
  mat3 turn = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx) * mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
  vec3 ray = normalize(vec3(screen * lens, -1.0));
  vec3 eye = vec3(0.0, 0.0, 5.6) * turn;
  vec3 look = ray * turn;
  float pixel = 2.0 * lens / min(size.x, size.y);
  float travelled = 3.4;
  float closest = 1e3;
  float grazed = travelled;
  bool hit = false;
  for (int i = 0; i < 90; i++) {
    float gap = field(eye + look * travelled);
    float miss = gap / (travelled * pixel);
    if (miss < closest) { closest = miss; grazed = travelled; }
    if (gap < 0.0008) { hit = true; break; }
    travelled += gap;
    if (travelled > 8.0) break;
  }
  float cover = hit ? 1.0 : clamp(1.0 - closest, 0.0, 1.0);
  if (cover <= 0.0) { color = vec4(0.0); return; }
  vec3 p = eye + look * (hit ? travelled : grazed);
  vec3 local = normal(p);
  vec3 n = turn * local;
  vec4 skin = surface(p, local);
  float shade = occlusion(p, local);
  float sun = dot(n, normalize(vec3(-0.45, 0.75, 0.55))) * 0.5 + 0.5;
  float facing = clamp(dot(n, -ray), 0.0, 1.0);
  float rim = pow(1.0 - facing, 3.2);
  vec3 lit = skin.rgb * (0.50 + 0.62 * sun * sun) * mix(vec3(0.62, 0.60, 0.74), vec3(1.0), shade);
  lit += skin.rgb * skin.rgb * 0.16;
  vec3 mirrored = surroundings(reflect(ray, n)) * mix(vec3(1.0), vec3(0.62, 0.68, 0.98), night);
  lit = mix(lit, mirrored, (0.05 + 0.75 * rim) * skin.a);
  lit += smoothstep(1.2, 2.2, mirrored.b) * 0.55 * skin.a;
  lit *= mix(vec3(1.0), vec3(0.90, 0.88, 1.0), night);
  lit += night * rim * vec3(0.10, 0.16, 0.42);
  color = vec4(clamp(lit, 0.0, 1.0) * cover, cover);
}`;
