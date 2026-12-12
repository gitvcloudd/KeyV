/**
 * Monolithic Terrain-Rooted Story-World Dioramas Part 1 (`v6.0` — Worlds 0, 1, 2):
 * - Every architectural structure is physically sunk (`-0.025..-0.04`) into a broader terrain plateau
 *   that fills continuously downward (`y -> -1.0`), guaranteeing ZERO floating buildings or cut bottoms!
 * - Artificial window/beacon glow scales by `lampPower` (subtle in daytime, warm at dusk/night).
 * - Sci-Fi Ringed Exoplanet dynamically positions opposite `sunPos.x` so Sun and Planet never collide!
 */
export const LANDSCAPE_EAST_GLSL = `
float sdBox2(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
  return length(pa - ba * h);
}
float aaFill(float d, float f) { return smoothstep(f, -f, d); }
float sq(float x) { return x * x; }

float ridgeCurve(float x, float freq, float seed) {
  float v = 0.0, amp = 0.50;
  for (int i = 0; i < 4; i++) {
    v += (1.0 - abs(sin(x * freq + seed))) * amp;
    freq *= 2.05; amp *= 0.48; seed += 1.73;
  }
  return v;
}

/* Layered organic conifer spruce profile (replaces simplistic flat triangle spikes) */
float pineForestProfile(float x, float freq) {
  float cell = fract(x * freq), id = floor(x * freq);
  float hVar = 0.62 + 0.38 * fract(sin(id * 91.7) * 437.5);
  float dx = abs(cell - 0.5) * 2.0;
  float tiers = (1.0 - dx) + 0.18 * sin((1.0 - dx) * 12.0) * (1.0 - dx);
  return max(0.0, tiers) * hVar;
}

float craneBird(vec2 p, float phase) {
  float flap = sin(phase) * 0.26;
  float wL = sdSeg(p, vec2(0.0), vec2(-0.017, 0.006 + flap * 0.013));
  float wR = sdSeg(p, vec2(0.0), vec2(0.017, 0.006 + flap * 0.013));
  return aaFill(min(wL, wR) - 0.0015, 0.0013);
}

/* U-shaped central valley dip so left/right wings frame the book & keep center airy */
float wingEnvelope(float uvx) {
  float centerDip = exp(-sq((uvx - 0.50) / 0.27));
  return 1.0 - 0.52 * centerDip;
}

/* 0. NON NUOC & LAU CO (Xianxia / Wuxia / Oriental History) */
vec3 evalWorldXianxia(
  vec2 uv, float aspect, float mobileMix, float hBase, float sc, float t, float lampPower,
  vec3 skyCol, vec3 landFar, vec3 landMid, vec3 landNear, vec3 mistCol, vec3 beaconCol
) {
  vec3 col = skyCol;
  float wEnv = wingEnvelope(uv.x);

  float farH = hBase + sc * (0.09 + 0.24 * ridgeCurve(uv.x * mix(2.1, 1.3, mobileMix), 2.3, 0.6) * wEnv);
  col = mix(col, mix(skyCol, landFar, 0.68), smoothstep(farH + 0.007, farH - 0.004, uv.y));

  float cloudFlow = noise2D(vec2(uv.x * 4.8 - t * 0.03, uv.y * 13.0)) * 0.6 + noise2D(vec2(uv.x * 10.5 + t * 0.02, uv.y * 22.0)) * 0.4;
  float seaBand = exp(-sq((uv.y - (hBase + sc * 0.13)) / (sc * 0.055))) * smoothstep(0.30, 0.78, cloudFlow);
  col = mix(col, mix(mistCol, vec3(1.0), 0.26), seaBand * 0.68);

  float midH = hBase + sc * (0.04 + 0.15 * ridgeCurve(uv.x * mix(2.7, 1.5, mobileMix) + 1.4, 2.7, 2.4) * wEnv);
  col = mix(col, landMid, smoothstep(midH + 0.005, midH - 0.003, uv.y));
  col = mix(col, mistCol, exp(-sq((uv.y - (hBase + sc * 0.04)) / (sc * 0.042))) * 0.46);

  vec2 pL = vec2((uv.x - mix(0.095, 0.11, mobileMix)) * aspect, uv.y - hBase) / sc;
  vec2 pR = vec2((uv.x - mix(0.915, 0.89, mobileMix)) * aspect, uv.y - hBase) / sc;
  float f = 0.0026;

  // Monolithic Left Cliff Terrace: broad flat rock crown [-0.26 .. +0.075] at y = 0.165 sloping down cleanly into valley!
  float cliffCrown = 0.165 - smoothstep(0.058, 0.145, pL.x) * 0.22 + 0.006 * sin(pL.x * 32.0) * smoothstep(0.07, 0.03, pL.x);
  float cliff = aaFill(pL.y - cliffCrown, 0.004) * (1.0 - smoothstep(0.135, 0.165, pL.x));

  // 3-Tier Oriental Pavilion physically SUNK (-0.025) into the flat rock terrace [-0.09 .. +0.05]
  vec2 q = pL - vec2(-0.022, 0.160);
  float plinth = aaFill(sdBox2(q - vec2(0.0, 0.004), vec2(0.068, 0.024)), f);
  float hall1 = aaFill(sdBox2(q - vec2(0.0, 0.044), vec2(0.050, 0.026)), f);
  float hall2 = aaFill(sdBox2(q - vec2(0.0, 0.100), vec2(0.037, 0.021)), f);
  float hall3 = aaFill(sdBox2(q - vec2(0.0, 0.148), vec2(0.024, 0.016)), f);
  float rx = abs(q.x);
  float eave1 = aaFill(max(rx - 0.090, abs(q.y - (0.070 + 2.3 * rx * rx)) - (0.012 - rx * 0.05)), f);
  float eave2 = aaFill(max(rx - 0.070, abs(q.y - (0.122 + 2.8 * rx * rx)) - (0.011 - rx * 0.05)), f);
  float eave3 = aaFill(max(rx - 0.049, abs(q.y - (0.165 + 3.7 * rx * rx)) - (0.009 - rx * 0.05)), f);
  float spire = aaFill(sdSeg(q, vec2(0.0, 0.172), vec2(0.0, 0.212)) - 0.0026, f);

  // Connected gnarled cliff-pine rooted inside the rock face at (0.048, 0.140)
  float trunk = aaFill(min(
    sdSeg(pL, vec2(0.038, 0.125), vec2(0.088, 0.158)),
    min(sdSeg(pL, vec2(0.088, 0.158), vec2(0.132, 0.164)), sdSeg(pL, vec2(0.074, 0.148), vec2(0.118, 0.136)))
  ) - 0.0042, f);
  float pad1 = aaFill(length((pL - vec2(0.092, 0.166)) * vec2(0.85, 2.3)) - 0.028, 0.004);
  float pad2 = aaFill(length((pL - vec2(0.132, 0.170)) * vec2(0.85, 2.4)) - 0.030, 0.004);
  float pad3 = aaFill(length((pL - vec2(0.118, 0.140)) * vec2(0.95, 2.5)) - 0.024, 0.004);
  float heroL = clamp(cliff + plinth + hall1 + hall2 + hall3 + eave1 + eave2 + eave3 + spire + trunk + pad1 + pad2 + pad3, 0.0, 1.0);

  // Right Summit: Broadened flat-crowned mountain plateau wider than the 5-tier Pagoda!
  float rDist = max(0.0, abs(pR.x - 0.01) - 0.046);
  float peakR = aaFill(pR.y - (0.195 - rDist * 1.15), 0.004);
  vec2 pr = pR - vec2(0.01, 0.188);
  float pag = aaFill(sdBox2(pr - vec2(0.0, 0.048), vec2(0.024 - max(0.0, pr.y) * 0.10, 0.062)), f);
  for (int k = 0; k < 4; k++) {
    float ky = 0.024 + float(k) * 0.025, kw = 0.041 - float(k) * 0.0055;
    pag += aaFill(max(abs(pr.x) - kw, abs(pr.y - (ky + 2.4 * pr.x * pr.x)) - 0.005), f);
  }
  pag += aaFill(sdSeg(pr, vec2(0.0, 0.110), vec2(0.0, 0.142)) - 0.002, f);

  // Continuous foreground mist base so nothing ever cuts flat at y = 0
  float fgFloor = aaFill(uv.y - (hBase + sc * 0.015 * wEnv), 0.012);
  col = mix(col, mix(landMid, landNear, 0.68), clamp(peakR + pag, 0.0, 1.0));
  col = mix(col, landNear, clamp(heroL + fgFloor * 0.65, 0.0, 1.0));

  float win1 = aaFill(sdBox2(vec2(abs(q.x) - 0.016, q.y - 0.044), vec2(0.007, 0.010)), 0.002);
  float win2 = aaFill(sdBox2(q - vec2(0.0, 0.100), vec2(0.010, 0.008)), 0.002);
  col += beaconCol * (clamp(win1 + win2, 0.0, 1.0) * 0.90 + exp(-length(q - vec2(0.0, 0.055)) * 20.0) * 0.22) * lampPower;

  float cranes = craneBird(pL - vec2(0.115, 0.32), t * 2.5) +
                 craneBird((pL - vec2(0.16, 0.345)) * 1.25, t * 2.5 + 1.1) +
                 craneBird((pR - vec2(-0.075, 0.35)) * 1.2, t * 2.3 + 2.2);
  return mix(col, landNear, clamp(cranes, 0.0, 1.0) * 0.82);
}

/* 1. DAI HONG NGAN & TINH CAU (Sci-Fi / Three-Body / Cosmos) */
vec3 evalWorldScifi(
  vec2 uv, float aspect, float mobileMix, float hBase, float sc, float t, float lampPower,
  vec3 skyCol, vec3 landFar, vec3 landMid, vec3 landNear, vec3 mistCol, vec3 beaconCol, vec2 sunPos
) {
  vec3 col = skyCol;
  float wEnv = wingEnvelope(uv.x);
  vec2 pL = vec2((uv.x - mix(0.135, 0.145, mobileMix)) * aspect, uv.y - hBase) / sc;
  vec2 pR = vec2((uv.x - mix(0.885, 0.865, mobileMix)) * aspect, uv.y - hBase) / sc;

  // De-conflicted Ringed Exoplanet: automatically sits on the opposite sky wing from the Sun/Moon!
  float planetSideX = sunPos.x < 0.5 ? mix(0.86, 0.84, mobileMix) : mix(0.14, 0.16, mobileMix);
  vec2 plCenter = vec2(planetSideX, mix(0.73, 0.80, mobileMix));
  vec2 plP = vec2((uv.x - plCenter.x) * aspect, uv.y - plCenter.y) / (sc * 0.78);
  float plRad = 0.074, plDist = length(plP);
  vec2 ringUv = mat2(0.90, -0.436, 0.436, 0.90) * plP;
  float ringR = length(vec2(ringUv.x * 0.56, ringUv.y * 2.15));
  float ringBand = smoothstep(0.128, 0.108, ringR) * smoothstep(0.066, 0.082, ringR);
  float ringFront = ringBand * smoothstep(-0.01, 0.02, -ringUv.y);
  float ringBack = ringBand * smoothstep(-0.01, 0.02, ringUv.y) * smoothstep(plRad - 0.002, plRad + 0.004, plDist);

  col = mix(col, mix(skyCol, beaconCol, 0.50), ringBack * 0.50);
  if (plDist < plRad + 0.004) {
    float pMask = aaFill(plDist - plRad, 0.003);
    vec2 n2 = plP / plRad;
    float nz = sqrt(max(0.0, 1.0 - min(1.0, dot(n2, n2))));
    vec3 toSun = normalize(vec3((sunPos.x - plCenter.x) * 2.2, (sunPos.y - plCenter.y) * 2.2, 0.55));
    float diff = smoothstep(-0.18, 0.85, dot(normalize(vec3(n2, nz)), toSun));
    vec3 planetBody = mix(mix(skyCol, landMid, 0.55), mix(beaconCol, vec3(1.0), 0.48), diff) + beaconCol * pow(1.0 - nz, 2.6) * 0.24;
    col = mix(col, planetBody, pMask * 0.88);
  }
  col = mix(col, mix(beaconCol, vec3(1.0), 0.45), ringFront * 0.65);

  float farH = hBase + sc * (0.09 + 0.18 * ridgeCurve(uv.x * 2.4 + 3.1, 2.2, 1.1) * wEnv);
  col = mix(col, mix(skyCol, landFar, 0.72), smoothstep(farH + 0.006, farH - 0.004, uv.y));
  float midH = hBase + sc * (0.04 + 0.11 * ridgeCurve(uv.x * 3.1 + 0.5, 2.6, 3.8) * wEnv);
  col = mix(col, landMid, smoothstep(midH + 0.004, midH - 0.003, uv.y));
  col = mix(col, mistCol, exp(-sq((uv.y - (hBase + sc * 0.04)) / (sc * 0.038))) * 0.38);

  float f = 0.0025;
  // Flat-crowned Radar Peak Summit wider than steel A-frame foundation plinth
  float lPlateau = max(0.0, abs(pL.x + 0.008) - 0.068);
  float peakL = aaFill(pL.y - (0.142 - lPlateau * 0.92), 0.004);
  float plinthL = aaFill(sdBox2(pL - vec2(-0.008, 0.132), vec2(0.064, 0.022)), f);
  vec2 hub = vec2(-0.008, 0.254);
  float truss = aaFill(min(
    min(sdSeg(pL, vec2(-0.056, 0.135), hub), sdSeg(pL, vec2(0.040, 0.135), hub)),
    min(sdSeg(pL, vec2(-0.034, 0.192), vec2(0.018, 0.192)), sdSeg(pL, vec2(-0.008, 0.135), hub))
  ) - 0.0036, f) + aaFill(length(pL - hub) - 0.018, f);

  // Corrected unit-determinant rotation & active structural dish backing bowl!
  vec2 dp = mat2(0.8387, 0.5446, -0.5446, 0.8387) * (pL - hub);
  float parabolaY = 1.92 * dp.x * dp.x;
  float dishShell = aaFill(max(abs(dp.x) - 0.146, abs(dp.y - parabolaY) - 0.011), f);
  float dishBack = aaFill(max(abs(dp.x) - 0.104, max(dp.y - parabolaY, (parabolaY - 0.026) - dp.y)), f);
  vec2 podPos = vec2(0.0, 0.132);
  float struts = aaFill(min(sdSeg(dp, vec2(-0.112, 0.024), podPos), min(sdSeg(dp, vec2(0.112, 0.024), podPos), sdSeg(dp, vec2(0.0), podPos))) - 0.0022, f);
  float pod = aaFill(length(dp - podPos) - 0.013, f);

  vec2 podWorld = hub + mat2(0.8387, -0.5446, 0.5446, 0.8387) * podPos;
  vec2 waveVec = pL - podWorld;
  float wDist = length(waveVec);
  float wCone = smoothstep(0.38, 0.80, dot(normalize(waveVec + 0.0001), vec2(0.5446, 0.8387)));
  float radioArcs = pow(sin(wDist * 92.0 - t * 2.4) * 0.5 + 0.5, 10.0) * wCone * exp(-wDist * 5.8) * step(0.03, wDist);
  col += beaconCol * radioArcs * (0.18 + 0.28 * lampPower);

  // Right Observatory Summit: Broadened plateau wider than the ±0.056 Observatory Dome base!
  float rPlateau = max(0.0, abs(pR.x - 0.02) - 0.088);
  float peakR = aaFill(pR.y - (0.136 - rPlateau * 0.88), 0.004);
  float domeBase = aaFill(sdBox2(pR - vec2(0.002, 0.134), vec2(0.054, 0.026)), f);
  float dome = aaFill(length(pR - vec2(0.002, 0.156)) - 0.050, f) * step(0.148, pR.y);
  float mast = aaFill(sdSeg(pR, vec2(0.076, 0.120), vec2(0.076, 0.252)) - 0.0024, f);

  col = mix(col, mix(landMid, landNear, 0.74), clamp(peakR + domeBase + dome + mast, 0.0, 1.0));
  col = mix(col, landNear, clamp(peakL + plinthL + truss + dishShell + dishBack + struts + pod, 0.0, 1.0));

  float blink = (0.55 + 0.45 * sin(t * 2.2)) * (0.28 + 0.72 * lampPower);
  float bGlow = exp(-length(pL - podWorld) * 78.0) * blink + exp(-length(pR - vec2(0.076, 0.255)) * 85.0) * blink;
  return col + mix(vec3(1.0, 0.36, 0.26), beaconCol, 0.50) * bGlow;
}

/* 2. THAP CHUONG & PHO SUONG (Gothic / Mystery / Steampunk / Scholarly) */
vec3 evalWorldGothic(
  vec2 uv, float aspect, float mobileMix, float hBase, float sc, float t, float lampPower,
  vec3 skyCol, vec3 landFar, vec3 landMid, vec3 landNear, vec3 mistCol, vec3 beaconCol
) {
  vec3 col = skyCol;
  float wEnv = wingEnvelope(uv.x);
  vec2 pL = vec2((uv.x - mix(0.128, 0.14, mobileMix)) * aspect, uv.y - hBase) / sc;
  vec2 pR = vec2((uv.x - mix(0.885, 0.865, mobileMix)) * aspect, uv.y - hBase) / sc;
  float f = 0.0025;

  // Smooth anti-aliased cathedral & spire skyline (no floor() jagged vertical tears!)
  float skyWave = 0.075 + 0.045 * ridgeCurve(uv.x * 4.5 + 0.9, 3.2, 1.4) * wEnv;
  col = mix(col, mix(skyCol, landFar, 0.65), smoothstep(hBase + sc * skyWave + 0.005, hBase + sc * skyWave - 0.003, uv.y));

  // Multi-arch stone viaduct bridge with piers anchored all the way down into foreground embankment!
  float bridgeTop = hBase + sc * 0.096;
  float archX = fract(uv.x * mix(8.5, 4.8, mobileMix)) - 0.5;
  float archCut = smoothstep(0.31, 0.28, length(vec2(archX, (uv.y - (hBase + sc * 0.035)) / (sc * 0.13))));
  float bridgeMask = smoothstep(bridgeTop + 0.002, bridgeTop - 0.002, uv.y) * (1.0 - archCut * step(uv.y, bridgeTop - sc * 0.018));
  col = mix(col, landMid, bridgeMask * 0.84);
  col = mix(col, mistCol, exp(-sq((uv.y - (hBase + sc * 0.042)) / (sc * 0.044))) * 0.50);

  // Continuous foreground river embankment extending downward so no building ever floats at y = 0!
  float embankment = aaFill(uv.y - (hBase + sc * 0.026 * wEnv), 0.005);

  // Left Hero: Gothic Clock Tower & Cathedral Nave extending deep (-0.25) into embankment
  float shaft = aaFill(sdBox2(pL - vec2(0.0, 0.04), vec2(0.046, 0.21)), f);
  float clockStage = aaFill(sdBox2(pL - vec2(0.0, 0.268), vec2(0.054, 0.042)), f);
  float belfry = aaFill(sdBox2(pL - vec2(0.0, 0.330), vec2(0.040, 0.024)), f);
  float spire = aaFill(max(abs(pL.x) - max(0.0, (0.472 - pL.y) * 0.30), max(0.350 - pL.y, pL.y - 0.472)), f);
  float pinnacles = aaFill(max(abs(abs(pL.x) - 0.046) - max(0.0, (0.364 - pL.y) * 0.16), max(0.306 - pL.y, pL.y - 0.364)), f);
  float finial = aaFill(sdSeg(pL, vec2(0.0, 0.470), vec2(0.0, 0.498)) - 0.0018, f);
  float sideHall = aaFill(sdBox2(pL - vec2(-0.095, 0.01), vec2(0.068, 0.14)), f) +
                   aaFill(max(abs(pL.x + 0.095) - max(0.0, (0.205 - pL.y) * 1.15), max(0.145 - pL.y, pL.y - 0.205)), f);

  // Right Academy: Chimneys rooted directly inside gable ridge peaks (-0.03 and +0.055), sunk -0.04 deep!
  float hallR = aaFill(sdBox2(pR - vec2(0.01, 0.02), vec2(0.115, 0.15)), f);
  float gable1 = aaFill(max(abs(pR.x + 0.03) - max(0.0, (0.262 - pR.y) * 0.74), max(0.165 - pR.y, pR.y - 0.262)), f);
  float gable2 = aaFill(max(abs(pR.x - 0.055) - max(0.0, (0.236 - pR.y) * 0.76), max(0.165 - pR.y, pR.y - 0.236)), f);
  float chim1 = aaFill(sdBox2(pR - vec2(-0.008, 0.238), vec2(0.009, 0.036)), f);
  float chim2 = aaFill(sdBox2(pR - vec2(0.074, 0.215), vec2(0.008, 0.032)), f);

  col = mix(col, mix(landMid, landNear, 0.80), clamp(hallR + gable1 + gable2 + chim1 + chim2, 0.0, 1.0));
  col = mix(col, landNear, clamp(embankment + shaft + clockStage + belfry + spire + pinnacles + finial + sideHall, 0.0, 1.0));

  // Clock Dial (clean architectural ivory in daylight, warmly glowing amber at dusk/night!)
  vec2 dialP = pL - vec2(0.0, 0.268);
  float dialR = length(dialP);
  float dialFace = aaFill(dialR - 0.030, 0.002);
  float hands = aaFill(min(sdSeg(dialP, vec2(0.0), vec2(-0.013, 0.015)), sdSeg(dialP, vec2(0.0), vec2(0.018, 0.010))) - 0.0022, 0.0012);
  float dialRim = aaFill(abs(dialR - 0.026) - 0.0015, 0.001);
  vec3 dialTint = mix(vec3(0.92, 0.91, 0.88), mix(beaconCol, vec3(1.0, 0.97, 0.88), 0.42), lampPower);
  col = mix(col, dialTint, dialFace * (1.0 - clamp(hands + dialRim, 0.0, 1.0) * 0.88));
  col += beaconCol * exp(-dialR * 32.0) * 0.26 * lampPower;

  float studyWins = aaFill(sdBox2(vec2(abs(pR.x + 0.03) - 0.016, pR.y - 0.125), vec2(0.007, 0.015)), 0.002) +
                    aaFill(sdBox2(pR - vec2(0.055, 0.125), vec2(0.008, 0.015)), 0.002);
  return col + beaconCol * clamp(studyWins, 0.0, 1.0) * 0.85 * lampPower;
}
`;
