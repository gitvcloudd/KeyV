/**
 * Monolithic Terrain-Rooted Story-World Dioramas Part 2 (`v6.0` — Worlds 3, 4, 5):
 * - World 3 (`Đồi Thông & Tàu Tuyết`): Railway viaduct connects continuously from the outer right screen edge
 *   directly into a sculpted Mountain Tunnel Portal (`vòm hầm núi đá`) — train emerges from the tunnel!
 * - World 4 (`Hải Đăng & Bờ Biển`): Wide coastal cliff headland supports both Keeper's House & Lighthouse;
 *   one-sided rotating searchlight beam scales naturally with dusk/night `lampPower`.
 * - World 5 (`Đại Mạc & Thành Cổ`): Right watchtower anchored on solid rocky desert outcrop; pointed spire minarets.
 */
export const LANDSCAPE_WEST_GLSL = `
/* 3. DOI THONG & TAU TUYET (Literary / Snow Country / Cozy Healing) */
vec3 evalWorldWinterTown(
  vec2 uv, float aspect, float mobileMix, float hBase, float sc, float t, float lampPower,
  vec3 skyCol, vec3 landFar, vec3 landMid, vec3 landNear, vec3 mistCol, vec3 beaconCol
) {
  vec3 col = skyCol;
  float wEnv = wingEnvelope(uv.x);
  vec2 pL = vec2((uv.x - mix(0.135, 0.145, mobileMix)) * aspect, uv.y - hBase) / sc;
  vec2 pR = vec2((uv.x - mix(0.875, 0.855, mobileMix)) * aspect, uv.y - hBase) / sc;
  float f = 0.0025;

  float farH = hBase + sc * (0.10 + 0.15 * ridgeCurve(uv.x * 2.0 + 0.7, 2.1, 0.9) * wEnv);
  col = mix(col, mix(skyCol, landFar, 0.66), smoothstep(farH + 0.007, farH - 0.004, uv.y));

  float hillMid = 0.055 + 0.050 * sin(uv.x * 4.6 + 2.2) * wEnv;
  float pinesMid = pineForestProfile(uv.x * mix(1.0, 0.55, mobileMix), 46.0) * 0.034 * wEnv;
  float midH = hBase + sc * (hillMid + pinesMid);
  col = mix(col, landMid, smoothstep(midH + 0.003, midH - 0.002, uv.y));
  col = mix(col, mistCol, exp(-sq((uv.y - (hBase + sc * 0.045)) / (sc * 0.038))) * 0.44);

  // Left Hero: Broad leveled snow knoll [-0.22 .. +0.11] rooting Chalet & 3-tier Spruce Trees deeply!
  float knollPlateau = max(0.0, abs(pL.x + 0.015) - 0.115);
  float knoll = aaFill(pL.y - (0.112 - knollPlateau * 0.75), 0.004);
  vec2 ch = pL - vec2(-0.012, 0.106);
  float cabinBody = aaFill(sdBox2(ch - vec2(0.0, 0.028), vec2(0.056, 0.042)), f);
  float cabinRoof = aaFill(max(abs(ch.x) - max(0.0, (0.138 - ch.y) * 0.96), max(0.066 - ch.y, ch.y - 0.138)), f);
  float cabinChim = aaFill(sdBox2(ch - vec2(0.026, 0.118), vec2(0.009, 0.028)), f);

  // 3-tier organic spruce trees with trunks rooted -0.04 inside the snow knoll!
  vec2 tr1 = pL - vec2(-0.106, 0.098), tr2 = pL - vec2(0.086, 0.096);
  float trunks = aaFill(sdBox2(tr1 - vec2(0.0, 0.015), vec2(0.008, 0.035)), f) +
                 aaFill(sdBox2(tr2 - vec2(0.0, 0.015), vec2(0.007, 0.035)), f);
  float pine1 = aaFill(max(abs(tr1.x) - max(0.0, (0.14 - tr1.y) * 0.44), max(0.03 - tr1.y, tr1.y - 0.14)), f) +
                aaFill(max(abs(tr1.x) - max(0.0, (0.19 - tr1.y) * 0.38), max(0.08 - tr1.y, tr1.y - 0.19)), f) +
                aaFill(max(abs(tr1.x) - max(0.0, (0.235 - tr1.y) * 0.34), max(0.13 - tr1.y, tr1.y - 0.235)), f);
  float pine2 = aaFill(max(abs(tr2.x) - max(0.0, (0.12 - tr2.y) * 0.42), max(0.03 - tr2.y, tr2.y - 0.12)), f) +
                aaFill(max(abs(tr2.x) - max(0.0, (0.165 - tr2.y) * 0.36), max(0.07 - tr2.y, tr2.y - 0.165)), f) +
                aaFill(max(abs(tr2.x) - max(0.0, (0.205 - tr2.y) * 0.32), max(0.115 - tr2.y, tr2.y - 0.205)), f);

  vec2 smP = ch - vec2(0.026, 0.146);
  float smSway = sin(smP.y * 25.0 - t * 1.0) * 0.016 * smoothstep(0.0, 0.16, smP.y);
  float smoke = exp(-sq((smP.x - smSway) / max(0.008, 0.010 + max(0.0, smP.y) * 0.15))) * smoothstep(0.0, 0.02, smP.y) * (1.0 - smoothstep(0.06, 0.21, smP.y));
  col = mix(col, mix(mistCol, vec3(1.0), 0.42), smoke * 0.45);

  // Right Companion: Continuous Stone Viaduct from right screen edge (pR.x -> +0.40) into sculpted Mountain Tunnel!
  // 1) Bridge spans continuously for all pR.x >= -0.075 all the way off the right edge of viewport!
  float bridgeSpan = step(-0.085, pR.x);
  float deck = aaFill(abs(pR.y - 0.118) - 0.008, f) * bridgeSpan;
  float spandrelX = mod(pR.x + 0.08, 0.056) - 0.028;
  float pierArch = smoothstep(0.021, 0.018, length(vec2(spandrelX, (pR.y - 0.094) * 0.85)));
  float piers = (aaFill(abs(spandrelX) - 0.0075, f) * step(pR.y, 0.118) +
                 step(0.094, pR.y) * step(pR.y, 0.118) * (1.0 - pierArch)) * bridgeSpan;

  // 2) Train glides from inside the mountain tunnel (pR.x = -0.075) out toward the right screen edge!
  float trainX = -0.15 + mod(t * 0.036, 0.48);
  float visibleOutsideTunnel = smoothstep(-0.072, -0.066, pR.x);
  float cars = aaFill(sdBox2(pR - vec2(trainX, 0.135), vec2(0.074, 0.012)), f) * visibleOutsideTunnel;
  col = mix(col, mix(landMid, landNear, 0.78), clamp(deck + piers + cars, 0.0, 1.0));

  float trainWins = aaFill(sdBox2(vec2(mod(pR.x - trainX + 0.066, 0.022) - 0.011, pR.y - 0.136), vec2(0.006, 0.0042)), 0.0015) *
                    step(abs(pR.x - trainX), 0.065) * visibleOutsideTunnel;
  col += beaconCol * clamp(trainWins, 0.0, 1.0) * (0.25 + 0.70 * lampPower);

  // 3) Foreground Mountain Ridge & Stone Tunnel Portal on inner side (pR.x ∈ [-0.20 .. -0.055]) occluding tunnel interior!
  float tunnelMtnH = 0.215 * exp(-sq((pR.x + 0.145) * 8.5));
  float tunnelMtn = aaFill(pR.y - tunnelMtnH, 0.004) * step(pR.x, -0.070);
  float portalRim = aaFill(sdBox2(pR - vec2(-0.070, 0.132), vec2(0.010, 0.026)), f);

  float valleyFloor = aaFill(uv.y - (hBase + sc * 0.018 * wEnv), 0.008);
  col = mix(col, landNear, clamp(valleyFloor * 0.7 + knoll + cabinBody + cabinRoof + cabinChim + trunks + pine1 + pine2 + tunnelMtn + portalRim, 0.0, 1.0));

  float cotWin = aaFill(sdBox2(vec2(abs(ch.x) - 0.021, ch.y - 0.036), vec2(0.010, 0.011)), 0.002);
  return col + beaconCol * clamp(cotWin, 0.0, 1.0) * (0.22 + 0.75 * lampPower);
}

/* 4. HAI DANG & BO BIEN (Coastal / Magical Realism / Fantasy Adventure) */
vec3 evalWorldCoastal(
  vec2 uv, float aspect, float mobileMix, float hBase, float sc, float t, float lampPower,
  vec3 skyCol, vec3 landFar, vec3 landMid, vec3 landNear, vec3 mistCol, vec3 beaconCol, vec2 sunPos
) {
  vec3 col = skyCol;
  vec2 pL = vec2((uv.x - mix(0.125, 0.14, mobileMix)) * aspect, uv.y - hBase) / sc;
  vec2 pR = vec2((uv.x - mix(0.885, 0.865, mobileMix)) * aspect, uv.y - hBase) / sc;
  float f = 0.0025;

  float seaY = hBase + sc * 0.095;
  float islandH = seaY + sc * 0.068 * exp(-sq((uv.x - 0.77) * 5.2));
  col = mix(col, mix(skyCol, landFar, 0.62), smoothstep(islandH + 0.004, islandH - 0.003, uv.y));

  if (uv.y < seaY + 0.003) {
    float seaDepth = clamp((seaY - uv.y) / max(seaY, 0.05), 0.0, 1.0);
    vec3 seaCol = mix(mix(skyCol, landFar, 0.55), landMid, pow(seaDepth, 0.65));
    float waveNoise = sin(uv.y * 185.0 + t * 2.2 + sin(uv.x * 36.0 + t)) * 0.5 + 0.5;
    float sunPath = exp(-sq((uv.x - sunPos.x) / (0.024 + seaDepth * 0.15))) * smoothstep(0.45, 0.95, waveNoise);
    seaCol += beaconCol * sunPath * (0.58 - seaDepth * 0.30);
    col = mix(col, seaCol, smoothstep(seaY + 0.003, seaY - 0.002, uv.y));
  }

  // One-sided directional searchlight cone active at dusk/night!
  vec2 lampPos = vec2(-0.008, 0.388);
  vec2 beamV = pL - lampPos;
  float beamAng = -0.10 + 0.06 * sin(t * 0.55);
  vec2 bRot = mat2(cos(beamAng), sin(beamAng), -sin(beamAng), cos(beamAng)) * beamV;
  float forwardMask = smoothstep(-0.01, 0.03, bRot.x);
  float beamCone = exp(-sq(bRot.y / (0.013 + max(0.0, bRot.x) * 0.12))) * exp(-max(0.0, bRot.x) * 1.5) * forwardMask;
  col += beaconCol * beamCone * 0.40 * lampPower;

  // Monolithic Left Headland Cliff: Wide flat rocky plateau [-0.28 .. +0.035] at y = 0.158 supporting BOTH Cottage & Lighthouse!
  float cliffPlateau = 0.158 - smoothstep(0.025, 0.125, pL.x) * 0.16 + 0.005 * sin(pL.x * 38.0) * smoothstep(0.04, 0.0, pL.x);
  float cliff = aaFill(pL.y - cliffPlateau, 0.004) * (1.0 - smoothstep(0.115, 0.145, pL.x));

  vec2 lh = pL - vec2(-0.008, 0.150);
  float tower = aaFill(max(abs(lh.x) - (0.028 - max(0.0, lh.y) * 0.046), max(-0.02 - lh.y, lh.y - 0.215)), f);
  float balcony = aaFill(sdBox2(lh - vec2(0.0, 0.218), vec2(0.026, 0.006)), f);
  float lanternRoom = aaFill(sdBox2(lh - vec2(0.0, 0.238), vec2(0.016, 0.015)), f);
  float cupola = aaFill(length(lh - vec2(0.0, 0.252)) - 0.018, f) * step(0.250, lh.y) +
                 aaFill(sdSeg(lh, vec2(0.0, 0.268), vec2(0.0, 0.285)) - 0.0018, f);
  float keeperHouse = aaFill(sdBox2(lh - vec2(-0.056, 0.012), vec2(0.032, 0.030)), f) +
                      aaFill(max(abs(lh.x + 0.056) - max(0.0, (0.072 - lh.y) * 1.25), max(0.040 - lh.y, lh.y - 0.072)), f);

  // Right Connected Jagged Coastal Reef & Headland (continuous from right edge!)
  float reefH = -0.06 + (0.145 + 0.095 * ridgeCurve(pR.x * 3.8 + 1.2, 2.4, 0.8)) * smoothstep(-0.14, 0.04, pR.x);
  float reefR = aaFill(pR.y - reefH, 0.004) * step(-0.14, pR.x);
  col = mix(col, mix(landMid, landNear, 0.76), reefR);
  col = mix(col, landNear, clamp(cliff + tower + balcony + lanternRoom + cupola + keeperHouse, 0.0, 1.0));

  float coreGlow = aaFill(length(pL - lampPos) - 0.011, 0.003) * (0.35 + 0.65 * lampPower) + exp(-length(pL - lampPos) * 38.0) * 0.50 * lampPower;
  float houseWin = aaFill(sdBox2(lh - vec2(-0.056, 0.024), vec2(0.008, 0.009)), 0.002) * lampPower;
  col += mix(beaconCol, vec3(1.0), 0.35) * (coreGlow + houseWin * 0.82);

  float gulls = craneBird(pR - vec2(-0.05, 0.30), t * 2.3 + 0.5) + craneBird((pR - vec2(0.02, 0.33)) * 1.25, t * 2.3 + 1.7);
  return mix(col, landNear, clamp(gulls, 0.0, 1.0) * 0.80);
}

/* 5. DAI MAC & THANH CO (Epic Desert / Dune / Ancient Citadel) */
vec3 evalWorldDesert(
  vec2 uv, float aspect, float mobileMix, float hBase, float sc, float t, float lampPower,
  vec3 skyCol, vec3 landFar, vec3 landMid, vec3 landNear, vec3 mistCol, vec3 beaconCol, vec2 sunPos
) {
  vec3 col = skyCol;
  float wEnv = wingEnvelope(uv.x);
  vec2 pL = vec2((uv.x - mix(0.13, 0.145, mobileMix)) * aspect, uv.y - hBase) / sc;
  vec2 pR = vec2((uv.x - mix(0.885, 0.865, mobileMix)) * aspect, uv.y - hBase) / sc;
  float f = 0.0025;

  // De-conflicted companion crescent moon opposite the Sun!
  float moon2X = sunPos.x < 0.5 ? 0.78 : 0.22;
  vec2 moon2 = vec2((uv.x - moon2X) * aspect, uv.y - mix(0.79, 0.83, mobileMix)) / sc;
  col = mix(col, mix(skyCol, beaconCol, 0.45), aaFill(length(moon2) - 0.026, 0.003) * 0.62);

  float d1Crest = hBase + sc * (0.125 + 0.065 * sin(uv.x * 4.2 + 0.4) * wEnv);
  vec3 duneFarCol = mix(landFar, mix(landFar, mistCol, 0.48), smoothstep(-0.2, 0.3, cos(uv.x * 4.2 + 0.4)));
  col = mix(col, duneFarCol, smoothstep(d1Crest + 0.004, d1Crest - 0.003, uv.y));

  float d2Crest = hBase + sc * (0.075 + 0.055 * sin(uv.x * 5.4 + 2.5) * wEnv);
  vec3 duneMidCol = mix(landMid, mix(landMid, beaconCol, 0.30), smoothstep(-0.15, 0.25, -cos(uv.x * 5.4 + 2.5)));
  col = mix(col, duneMidCol, smoothstep(d2Crest + 0.003, d2Crest - 0.002, uv.y));

  // Left Sandstone Mesa wider than Citadel + Pointed Moorish Spire Minarets
  float mesa = aaFill(pL.y - (0.122 - smoothstep(0.095, 0.165, abs(pL.x + 0.01)) * 0.10), 0.004);
  vec2 ct = pL - vec2(-0.01, 0.115);
  float walls = aaFill(sdBox2(ct - vec2(0.0, 0.026), vec2(0.082, 0.036)), f);
  float mainDome = aaFill(length(ct - vec2(0.0, 0.064)) - 0.040, f) * step(0.058, ct.y) +
                   aaFill(max(abs(ct.x) - max(0.0, (0.124 - ct.y) * 0.26), max(0.098 - ct.y, ct.y - 0.124)), f);
  float mx = abs(ct.x) - 0.068;
  float minarets = aaFill(sdBox2(vec2(mx, ct.y - 0.076), vec2(0.0085, 0.052)), f) +
                   aaFill(max(abs(mx) - max(0.0, (0.158 - ct.y) * 0.32), max(0.126 - ct.y, ct.y - 0.158)), f);

  // Right Desert Outcrop Mesa anchoring the Watchtower & Kasbah walls firmly into terrain!
  float mesaR = aaFill(pR.y - (0.112 - smoothstep(0.065, 0.135, abs(pR.x - 0.015)) * 0.09), 0.004);
  float towerR = aaFill(sdBox2(pR - vec2(0.015, 0.132), vec2(0.026, 0.048)), f) +
                 aaFill(sdBox2(pR - vec2(-0.022, 0.112), vec2(0.032, 0.024)), f) +
                 aaFill(length(pR - vec2(0.015, 0.180)) - 0.022, f) * step(0.178, pR.y);

  float duneFg = aaFill(uv.y - (hBase + sc * 0.022 * wEnv), 0.008);
  col = mix(col, mix(landMid, landNear, 0.76), clamp(mesaR + towerR, 0.0, 1.0));
  col = mix(col, landNear, clamp(duneFg * 0.75 + mesa + walls + mainDome + minarets, 0.0, 1.0));

  float citadelLights = aaFill(sdBox2(vec2(abs(ct.x) - 0.024, ct.y - 0.036), vec2(0.006, 0.010)), 0.002) +
                        aaFill(sdBox2(ct - vec2(0.0, 0.036), vec2(0.008, 0.012)), 0.002);
  return col + beaconCol * clamp(citadelLights, 0.0, 1.0) * 0.90 * lampPower;
}
`;
