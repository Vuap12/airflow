export type Weather = "calm" | "rain" | "storm" | "sun";
export type Sky = { sun: number; rain: number; storm: number };

/** The order in which the cloud changes each time it is touched. */
export const WEATHERS: Weather[] = ["calm", "rain", "storm", "sun"];

/** How much of each thing a kind of weather has. */
export const SKIES: Record<Weather, Sky> = {
  calm: { sun: 0, rain: 0, storm: 0 },
  rain: { sun: 0, rain: 1, storm: 0 },
  storm: { sun: 0, rain: 0.8, storm: 1 },
  sun: { sun: 1, rain: 0, storm: 0 },
};

/** The cloud and what it turns into: a sun with its rays, drops that fall and a bolt, as distances in space. */
export const WEATHER_SHAPES = `
float sunny(vec3 p) {
  float ball = length(p) - 0.66;
  float slice = 6.2831853 / 9.0;
  float angle = mod(atan(p.y, p.x) + time * 0.35 + slice * 0.5, slice) - slice * 0.5;
  vec2 ray = length(p.xy) * vec2(cos(angle), sin(angle));
  float beam = length(vec3(ray.x - clamp(ray.x, 0.96, 1.20), ray.y, p.z)) - 0.105;
  return min(ball, beam);
}

float drops(vec3 p) {
  float nearest = 1e3;
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    float way = fract(time * 0.85 + n * 0.381);
    vec3 q = p - vec3(-0.74 + n * 0.30, -0.82 - way * 1.75, 0.30 * sin(n * 2.4));
    float r = 0.125 * rain * smoothstep(0.0, 0.14, way) * smoothstep(1.0, 0.86, way);
    float tail = clamp(q.y / 0.30, 0.0, 1.0);
    nearest = min(nearest, length(vec3(q.x, q.y - 0.26 * tail, q.z)) - r * (1.0 - 0.88 * tail));
  }
  return nearest;
}

float bolt(vec3 p) {
  vec2 v[6] = vec2[6](vec2(0.16, 0.74), vec2(-0.36, -0.10), vec2(-0.05, -0.06), vec2(-0.20, -0.80), vec2(0.38, 0.14), vec2(0.06, 0.10));
  vec3 q = (p - vec3(0.02, -1.38, 0.10)) / max(storm, 0.05);
  float side = 1.0;
  float nearest = 1e6;
  for (int i = 0; i < 6; i++) nearest = min(nearest, edge(q.xy, v[i], v[(i + 5) % 6], side));
  vec2 w = vec2(side * sqrt(nearest), abs(q.z) - 0.10);
  return (min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.07) * max(storm, 0.05);
}

float weather(vec3 p) {
  vec3 q = p / puff;
  float body = sun < 0.01 ? cloud(q) : sun > 0.99 ? sunny(q) : mix(cloud(q), sunny(q), sun);
  if (rain > 0.02) body = min(body, drops(q));
  if (storm > 0.02) body = min(body, bolt(q));
  return body * puff * 0.86;
}`;

export const WEATHER_SKIN = `
vec4 weather_skin(vec3 p) {
  vec3 q = p / puff;
  if (storm > 0.02 && bolt(q) < 0.012) return vec4(vec3(1.0, 0.80, 0.16) * (1.12 + 0.5 * step(0.93, fract(time * 0.9))), 0.30);
  if (rain > 0.02 && drops(q) < 0.012) return vec4(0.26, 0.62, 1.0, 0.95);
  vec3 tone = brand(q);
  tone = mix(tone, mix(vec3(0.90, 0.95, 1.0), vec3(0.50, 0.62, 0.82), smoothstep(0.7, -0.8, q.y)), min(rain * 1.25, 1.0));
  tone = mix(tone, mix(vec3(0.52, 0.52, 0.74), vec3(0.20, 0.19, 0.38), smoothstep(0.8, -0.8, q.y)), storm);
  tone = mix(tone, mix(vec3(1.0, 0.86, 0.28), vec3(1.0, 0.55, 0.12), smoothstep(0.7, -0.8, q.y)), sun);
  return vec4(tone, 0.55);
}`;
