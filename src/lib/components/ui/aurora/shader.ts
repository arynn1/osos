// GLSL for the aurora: drifting light ribbons with rays and film grain.

export const VERTEX = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const FRAGMENT = `
precision highp float;

varying vec2 vUv;

uniform vec2 uSize;
uniform float uTime;
uniform vec2 uSway;
uniform float uFade;
uniform vec3 uTintA;
uniform vec3 uTintB;
uniform vec3 uTintC;
uniform vec3 uBase;

const int RIBBONS = 4;
const float SPEED = 0.2;
const float WAVE_HEIGHT = 0.13;
const float WAVE_DENSITY = 4.1;
const float THICKNESS = 0.065;
const float VEIL = 0.1;
const float HORIZON = -0.36;
const float TILT = 0.11;
const float STACK = 0.2;
const float RAY_MIX = 0.45;
const float RAY_DENSITY = 26.0;
const float RAY_SPEED = 0.8;
const float BRIGHTNESS = 0.82;
const float GRAIN = 0.05;
const float GRAIN_FPS = 24.0;

float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.103, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 ramp(float h) {
  float x = fract(h) * 3.0;
  vec3 color = mix(uTintA, uTintB, smoothstep(0.0, 1.0, x));
  color = mix(color, uTintC, smoothstep(1.0, 2.0, x));
  return mix(color, uTintA, smoothstep(2.0, 3.0, x));
}

float pulse(float t, float rate, float phase) {
  return 0.5 + 0.5 * sin(t * rate + phase);
}

void main() {
  vec2 pixel = vUv * uSize;
  float unit = max(min(uSize.x, uSize.y), 1.0);
  vec2 p = vec2(
    (pixel.x - 0.5 * uSize.x) / unit,
    (pixel.y - 0.5 * uSize.y) / max(uSize.y, 1.0)
  );

  float t = uTime * SPEED;
  float x = p.x + uSway.x * 0.35;
  float across = clamp(x * 0.5 + 0.5, 0.0, 1.0);
  vec3 light = vec3(0.0);

  for (int i = 0; i < RIBBONS; i++) {
    float layer = (float(i) + 0.5) / float(RIBBONS);
    float phase = layer * 6.2831853;

    float travel = x * WAVE_DENSITY + t * 0.6 + phase * 1.7;
    float wave =
      sin(travel) * 0.55 +
      sin(travel * 0.53 + phase) * 0.3 +
      sin(travel * 2.17 - t * 0.9) * 0.15;
    wave += sin(x * 21.0 + t * 5.4) * 0.09 * pulse(t, 3.07, 2.4);

    float height = mix(0.65, 1.25, layer) * (0.7 + 0.6 * pulse(t, 2.41, 1.15));
    float center =
      HORIZON + uSway.y * 0.25 + TILT * x + wave * WAVE_HEIGHT * height +
      (layer - 0.5) * STACK;

    float offset = p.y - center;
    float width = THICKNESS * mix(0.55, 1.35, layer) *
      (0.75 + 0.5 * pulse(t, 1.73, 0.0)) * (1.1 - 0.5 * across);

    float core = width * width / (offset * offset + width * width);
    float veil = exp(-max(offset, 0.0) / VEIL) * exp(-max(-offset, 0.0) / (width * 2.5));
    float rays = 1.0 - RAY_MIX +
      RAY_MIX * (0.5 + 0.5 * sin(x * RAY_DENSITY + phase * 3.1 + t * RAY_SPEED));

    float glow = (core * 0.85 + veil * 0.55) * rays * (0.6 + 0.7 * pulse(t, 0.87, 0.6));
    light += ramp(layer + across * 0.28 + t * 0.025) * glow;
  }

  vec3 falloff = exp(-2.0 * light * BRIGHTNESS);
  vec3 color = (1.0 - falloff) / (1.0 + falloff);
  float cover = clamp(max(color.r, max(color.g, color.b)), 0.0, 1.0);

  float frame = floor(uTime * GRAIN_FPS);
  float speck = hash(vec3(floor(pixel), frame)) + hash(vec3(floor(pixel * 0.5) + 7.0, frame)) - 1.0;
  color *= 1.0 + speck * GRAIN * cover * (1.0 - cover) * 6.0;

  vec3 lit = clamp(color, 0.0, 1.0) * uFade;
  gl_FragColor = vec4(lit + uBase * (1.0 - cover * uFade), 1.0);
}
`;
