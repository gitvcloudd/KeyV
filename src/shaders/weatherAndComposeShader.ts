import { LANDSCAPE_EAST_GLSL } from './landscapeWorldsEast';
import { LANDSCAPE_WEST_GLSL } from './landscapeWorldsWest';

export const QUAD_VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/**
 * PASS 1 (`0.62x DPR` Offscreen RGBA8 FBO, Temporal Decoupled `0–12fps`):
 * Renders Atmospheric Sky, Sun/Moon, Clouds, 6 Monolithic Terrain-Rooted Story Worlds,
 * and Quadratic-Bezier Mie Warm-Mist Floor Dissolve into Museum Neutral Canvas.
 */
export const PANORAMA_FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;

uniform float uIsNight;
uniform float uDuskFactor;
uniform vec2 uSunPos;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
uniform vec3 uSunColor;
uniform vec3 uLandFar;
uniform vec3 uLandMid;
uniform vec3 uLandNear;
uniform vec3 uMistColor;
uniform vec3 uBeaconColor;
uniform vec3 uCanvasColor;
uniform float uWeatherDim;

uniform vec4 uLandWeightsA;
uniform vec3 uLandWeightsB;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec3 bezier3Color(vec3 a, vec3 b, vec3 c, float t) {
  float m = 1.0 - t;
  return m * m * a + 2.0 * m * t * b + t * t * c;
}

${LANDSCAPE_EAST_GLSL}
${LANDSCAPE_WEST_GLSL}

vec3 evalBaseSky(vec2 uv, float aspect, float mobileMix, float hBase, float t) {
  float skyT = clamp((uv.y - hBase) / max(1.0 - hBase, 0.22), 0.0, 1.0);
  vec3 sky = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.48, skyT));
  sky = mix(sky, uSkyZenith, smoothstep(0.40, 1.0, skyT));
  sky = mix(sky, uSkyHorizon, exp(-abs(uv.y - hBase - 0.035) * 5.4) * 0.40);

  if (uIsNight > 0.02) {
    vec2 sGrid = vec2(uv.x * aspect, uv.y) * 50.0;
    float sr = hash21(floor(sGrid));
    if (sr > 0.88) {
      vec2 sp = fract(sGrid) - 0.5 - (vec2(fract(sr * 13.1), fract(sr * 27.9)) - 0.5) * 0.55;
      float star = smoothstep(0.072, 0.008, length(sp)) * (0.55 + 0.45 * sin(t * (1.5 + sr * 2.3) + sr * 20.0));
      sky += vec3(0.86, 0.92, 1.0) * star * smoothstep(0.22,0.44,abs(uv.x-0.5)) * smoothstep(hBase + 0.05, hBase + 0.24, uv.y) * uIsNight * 0.85;
    }
  }

  vec2 sunDelta = vec2((uv.x - uSunPos.x) * aspect, uv.y - uSunPos.y);
  float sunDist = length(sunDelta);
  float discRad = mix(0.036, 0.026, mobileMix) * (1.0 - 0.18 * uIsNight);
  float corona = exp(-sunDist * 5.0) * 0.48 + exp(-sunDist * 14.5) * 0.34;
  float clearFactor = clamp(1.0 - uWeatherDim * 0.52, 0.28, 1.0);
  float rayAng = sunDist > 0.0001 ? atan(sunDelta.y, sunDelta.x) : 0.0;
  float godRays = smoothstep(0.25, 0.95, sin(rayAng * 7.0 + 1.2) * 0.5 + sin(rayAng * 13.0 - t * 0.10) * 0.3 + 0.5) *
                  exp(-sunDist * 1.7) * smoothstep(0.1, 0.8, uSunPos.y - uv.y + 0.35);
  sky += uSunColor * (corona * mix(0.34, 0.17, uIsNight) + godRays * 0.13 * clearFactor * (1.0 - uIsNight));
  sky = mix(sky, mix(uSunColor, vec3(1.0), 0.58), (1.0 - smoothstep(discRad - 0.002, discRad + 0.004, sunDist)) * (0.73 + clearFactor * 0.24));

  float cUvY = (uv.y - hBase) / max(1.0 - hBase, 0.28);
  if (cUvY > 0.10) {
    vec2 cUv = vec2(uv.x * mix(2.3, 1.35, mobileMix) - t * 0.011, cUvY * 4.6);
    float c1 = noise2D(cUv) * 0.62 + noise2D(cUv * 2.3 + 4.1) * 0.38;
    float cloudBand = smoothstep(0.52, 0.84, c1) * smoothstep(0.10, 0.34, cUvY) * (1.0 - smoothstep(0.72, 0.98, cUvY));
    sky = mix(sky, mix(mix(uSkyMid, uSkyHorizon, 0.65), uSunColor, 0.42), cloudBand * 0.20);
  }
  return sky;
}

void main() {
  vec2 uv = clamp(vUv + uPointer * vec2(0.007, 0.004), vec2(0.001), vec2(0.999));
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float mobileMix = 1.0 - smoothstep(0.78, 1.12, aspect);
  float hBase = mix(0.21, 0.19, mobileMix);
  float sc = mix(0.82, 0.32, mobileMix);
  float lampPower = clamp(uIsNight * 0.95 + uDuskFactor * 0.66 + uWeatherDim * 0.16, 0.05, 1.0);

  vec3 baseSky = evalBaseSky(uv, aspect, mobileMix, hBase, uTime);
  vec3 accum = vec3(0.0);
  float totalW = 0.0;

  if (uLandWeightsA.x > 0.004) { accum += evalWorldXianxia(uv, aspect, mobileMix, hBase, sc, uTime, lampPower, baseSky, uLandFar, uLandMid, uLandNear, uMistColor, uBeaconColor) * uLandWeightsA.x; totalW += uLandWeightsA.x; }
  if (uLandWeightsA.y > 0.004) { accum += evalWorldScifi(uv, aspect, mobileMix, hBase, sc, uTime, lampPower, baseSky, uLandFar, uLandMid, uLandNear, uMistColor, uBeaconColor, uSunPos) * uLandWeightsA.y; totalW += uLandWeightsA.y; }
  if (uLandWeightsA.z > 0.004) { accum += evalWorldGothic(uv, aspect, mobileMix, hBase, sc, uTime, lampPower, baseSky, uLandFar, uLandMid, uLandNear, uMistColor, uBeaconColor) * uLandWeightsA.z; totalW += uLandWeightsA.z; }
  if (uLandWeightsA.w > 0.004) { accum += evalWorldWinterTown(uv, aspect, mobileMix, hBase, sc, uTime, lampPower, baseSky, uLandFar, uLandMid, uLandNear, uMistColor, uBeaconColor) * uLandWeightsA.w; totalW += uLandWeightsA.w; }
  if (uLandWeightsB.x > 0.004) { accum += evalWorldCoastal(uv, aspect, mobileMix, hBase, sc, uTime, lampPower, baseSky, uLandFar, uLandMid, uLandNear, uMistColor, uBeaconColor, uSunPos) * uLandWeightsB.x; totalW += uLandWeightsB.x; }
  if (uLandWeightsB.y > 0.004) { accum += evalWorldDesert(uv, aspect, mobileMix, hBase, sc, uTime, lampPower, baseSky, uLandFar, uLandMid, uLandNear, uMistColor, uBeaconColor, uSunPos) * uLandWeightsB.y; totalW += uLandWeightsB.y; }
  if (uLandWeightsB.z > 0.004 || totalW < 0.001) {
    float wMin = max(uLandWeightsB.z, 1.0 - totalW);
    accum += baseSky * wMin;
    totalW += wMin;
  }
  vec3 worldCol = accum / max(totalW, 0.001);

  // Atmospheric Cloud-Mist Floor: dissolves dark mountain bases into warm Mie mist -> Museum Canvas!
  float mistTop = mix(0.18, 0.15, mobileMix);
  float mistBot = mix(0.02, 0.01, mobileMix);
  float floorT = clamp((mistTop - uv.y) / max(mistTop - mistBot, 0.05), 0.0, 1.0);
  worldCol = bezier3Color(worldCol, mix(uMistColor, uCanvasColor, 0.45), uCanvasColor, smoothstep(0.0, 1.0, floorT));

  gl_FragColor = vec4(clamp(worldCol, 0.0, 1.0), 1.0);
}
`;

/**
 * PASS 2 (`30fps` Glass Weather & Weather Mask Compositor):
 * - Samples `uSceneTex` with 1:1 Isotropic Glass Raindrops (zero vertical stretching!)
 * - Excludes foreground rain/snow clutter from crossing Vietnamese typography & shelf spines
 * - Applies Interleaved Gradient Noise Dithering (`±0.6/255`) eliminating 8-bit OLED banding.
 */
export const COMPOSITOR_FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;
uniform sampler2D uSceneTex;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uSunColor;
uniform vec3 uMistColor;
uniform vec3 uCanvasColor;
uniform float uRainMix;
uniform float uSnowMix;
uniform vec4 uTextSafeBox;  // (xMin, yMin, xMax, yMax) measured live from .showcase-editorial-copy
uniform vec4 uShelfSafeBox; // (xMin, yMin, xMax, yMax) measured live from .crystal-shelf-unit

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float sdSafeRect(vec2 uv, vec4 box) {
  vec2 center = 0.5 * (box.xy + box.zw);
  vec2 halfSize = max(vec2(0.001), 0.5 * (box.zw - box.xy));
  vec2 d = abs(uv - center) - halfSize;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

vec3 toLin(vec3 c) { return c * c; }
vec3 toSrgb(vec3 c) { return sqrt(max(c, vec3(0.0))); }

/* True 1:1 Isotropic Pixel-Square Glass Raindrops (Zero vertical stretching on portrait phones!) */
vec4 evalIsotropicRain(vec2 uv, float aspect, float t, float freq, float speedScale) {
  // Square pixel-space coordinates: 1 unit in X == 1 unit in Y!
  vec2 iso = vec2(uv.x * aspect + uv.y * 0.04, uv.y) * freq;
  float colId = floor(iso.x);
  float colRnd = hash21(vec2(colId, freq));

  // Lane height is 2.4 square units tall, but we un-scale gv.y back to isotropic pixel units!
  float laneAspect = 2.4;
  vec2 laneP = vec2(iso.x, iso.y / laneAspect);
  float speed = (0.28 + 0.24 * colRnd) * speedScale;
  float slide = t * speed + colRnd * 6.28;
  laneP.y += slide + sin(slide * 2.2 + sin(slide * 4.4) * 0.5) * 0.30;
  laneP.x += sin(uv.y * 12.0 + colRnd * 11.0) * 0.10;

  vec2 gv = fract(laneP) - 0.5;
  // Restore exact 1:1 isotropic pixel metric!
  vec2 pxD = vec2(gv.x, gv.y * laneAspect);

  float rnd = hash21(floor(laneP));
  if (rnd < 0.32) return vec4(0.0);

  vec2 dropPos = vec2((fract(rnd * 17.3) - 0.5) * 0.36, -0.32);
  vec2 d = pxD - dropPos;
  // Subtle natural teardrop: slightly narrower top, round bottom belly (1:1.25 max ratio)
  vec2 td = vec2(d.x / (0.88 - 0.22 * clamp(d.y * 2.2, -0.4, 0.5)), d.y * 0.86);
  float r = length(td);
  float rad = 0.13 + fract(rnd * 31.7) * 0.065;

  float dropMask = smoothstep(rad, rad * 0.68, r);
  vec2 normXY = (td / max(rad, 0.001)) * dropMask;
  float normZ = sqrt(max(0.0, 1.0 - min(1.0, dot(normXY, normXY))));

  // Fine glistening beaded water trail above drop
  float trailY = pxD.y - dropPos.y;
  float trailX = abs(pxD.x - dropPos.x);
  float microBead = smoothstep(0.042, 0.010, length(vec2(trailX, fract(trailY * 3.2) - 0.5) * vec2(1.0, 0.55))) *
                    step(0.08, trailY) * step(trailY, 1.15);

  float lowerCrescent = smoothstep(0.28, 0.92, -normXY.y) * smoothstep(rad * 0.45, rad * 0.94, r) * dropMask;
  float spec = lowerCrescent * 1.10 + pow(normZ, 8.0) * dropMask * 0.32 + microBead * 0.30;
  // Divide X offset by aspect so horizontal refraction is 1:1 isotropic!
  vec2 refractUvOff = vec2(-normXY.x / max(aspect, 0.35), -normXY.y) * (1.0 - normZ * 0.45) * 0.036;
  return vec4(refractUvOff, spec, max(dropMask, microBead * 0.65));
}

float evalExteriorRainStreaks(vec2 uv, float aspect, float t) {
  vec2 p = mat2(0.972, -0.235, 0.235, 0.972) * vec2(uv.x * aspect, uv.y);
  float acc = 0.0;
  for (int k = 0; k < 2; k++) {
    float fk = float(k);
    vec2 g = p * mix(vec2(38.0, 2.1), vec2(62.0, 3.0), fk);
    float rnd = hash21(vec2(floor(g.x), fk * 19.7));
    if (rnd > 0.34) {
      float fy = fract(g.y + t * (3.8 + fk * 1.5 + rnd * 1.6) + rnd * 11.0);
      acc += smoothstep(0.075, 0.0, abs(fract(g.x) - 0.5)) * smoothstep(0.0, 0.10, fy) * (1.0 - smoothstep(0.12, 0.64, fy)) * mix(0.32, 0.18, fk);
    }
  }
  return acc;
}

float evalSnowLayer(vec2 uv, float aspect, float t, float scale, float speed, float softness) {
  vec2 p = vec2(uv.x * aspect, uv.y) * scale;
  p.y += t * speed;
  p.x += sin(t * 0.45 + p.y * 0.45) * 0.26 + t * speed * 0.16;
  vec2 id = floor(p), gv = fract(p) - 0.5;
  float acc = 0.0;
  for (int dy = -1; dy <= 1; dy++) {
    for (int dx = -1; dx <= 1; dx++) {
      vec2 offs = vec2(float(dx), float(dy));
      float rnd = hash21(id + offs);
      if (rnd > 0.36) {
        vec2 j = vec2(fract(rnd * 13.7) - 0.5, fract(rnd * 29.3) - 0.5) * 0.66;
        j.x += sin(t * (0.85 + rnd) + rnd * 6.28) * 0.13;
        float rad = (0.072 + fract(rnd * 43.1) * 0.090) * (1.0 + softness * 0.80);
        acc += smoothstep(rad, rad * (1.0 - softness * 0.90), length(gv - offs - j)) * (0.55 + 0.45 * fract(rnd * 7.7));
      }
    }
  }
  return clamp(acc, 0.0, 1.0);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // 1. Live DOM-Anchored Safe Zones (works accurately on Desktop, Mobile, AND 980x2050 Chrome Desktop Mode!)
  float textMask = 1.0 - smoothstep(-0.015, 0.085, sdSafeRect(uv, uTextSafeBox));
  float shelfMask = (1.0 - smoothstep(-0.010, 0.065, sdSafeRect(uv, uShelfSafeBox))) * 0.72;
  // Weather Exclusion Zone: keeps raindrops & bokeh flakes from cutting across Vietnamese letters!
  float weatherAllow = clamp(1.0 - textMask - shelfMask * 1.4, 0.0, 1.0);

  weatherAllow *= mix(0.14, 0.84, smoothstep(0.19, 0.48, abs(uv.x - 0.5)));
  // 2. Isotropic 1:1 Glass Raindrops (max-blended so intersecting drops never double refraction)
  vec4 rain = vec4(0.0);
  if (uRainMix > 0.01 && weatherAllow > 0.02) {
    vec4 d1 = evalIsotropicRain(uv, aspect, uTime, 12.5, 1.0);
    vec4 d2 = evalIsotropicRain(uv + vec2(0.19, 0.33), aspect, uTime, 21.0, 0.78);
    rain = (d1.w >= d2.w ? d1 : d2) * uRainMix * weatherAllow;
  }

  vec2 sampleUv = clamp(uv + rain.xy, vec2(0.002), vec2(0.998));
  vec3 sharpCol = texture2D(uSceneTex, sampleUv).rgb;

  vec3 col = sharpCol;

  // 4. Exterior Rain Streaks + Glass Droplet Specular Crescents
  if (uRainMix > 0.01) {
    float streaks = evalExteriorRainStreaks(sampleUv, aspect, uTime) * uRainMix * weatherAllow;
    col += mix(uMistColor, vec3(0.94, 0.97, 1.0), 0.55) * streaks * 0.42;
    col += mix(uSunColor, vec3(1.0), 0.60) * rain.z * 0.36;
  }

  // 5. 3-Layer Winter Snowfall + Corner Frost (attenuated cleanly over typography)
  if (uSnowMix > 0.01) {
    float snowFar = evalSnowLayer(uv, aspect, uTime, 28.0, 0.58, 0.24);
    float snowMid = evalSnowLayer(uv + vec2(0.17, 0.31), aspect, uTime, 14.5, 0.42, 0.45);
    float snowFg = evalSnowLayer(uv + vec2(0.41, 0.13), aspect, uTime, 6.2, 0.25, 0.88);
    vec3 flakeTint = mix(vec3(0.97, 0.99, 1.0), uSunColor, 0.22);
    col = mix(col, flakeTint, clamp(snowFar * 0.38 + snowMid * 0.65, 0.0, 0.88) * uSnowMix * weatherAllow);
    col = mix(col, mix(vec3(1.0), uSunColor, 0.25), snowFg * 0.48 * uSnowMix * weatherAllow);

    vec2 edgeD = abs(uv - 0.5) * 2.0;
    float cornerFrost = smoothstep(0.80, 1.08, max(edgeD.x, edgeD.y));
    col = mix(col, mix(vec3(0.94, 0.97, 1.0), uCanvasColor, 0.45), cornerFrost * 0.22 * uSnowMix);
  }

  // 6. Seamless Bottom Dissolve into Museum Neutral Canvas + Interleaved Gradient Noise Dithering
  float bottomSeam = 1.0 - smoothstep(0.005, 0.13, uv.y);
  col = mix(col, uCanvasColor, bottomSeam);

  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  col += (ign - 0.5) * (1.2 / 255.0);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
