import React, { useEffect, useRef, useState } from 'react';
import { LANDSCAPE_PRESETS, LIGHTING_PRESETS, Rgb3 } from '../../shaders/atmosphereConfigs';
import {
  compileWebglProgram,
  configureNpotRgbaFbo,
  lerpRgb3,
  measureHeroUvSafeBoxes
} from '../../shaders/microWebglFbo';
import {
  COMPOSITOR_FRAGMENT_SHADER,
  PANORAMA_FRAGMENT_SHADER,
  QUAD_VERTEX_SHADER
} from '../../shaders/weatherAndComposeShader';
import { LandscapeId, LightingPresetId, WeatherPresetId } from '../../types/keyv';

export const EditorialDraftingMotif: React.FC<{
  lighting: LightingPresetId;
  weather: WeatherPresetId;
  landscape: LandscapeId;
  paused?: boolean;
  still:boolean;
}> = ({ lighting, weather, landscape, still, paused = false }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglReady, setWebglReady] = useState(false);
  const wake = useRef<()=>void>(()=>{});
  useEffect(()=>wake.current(),[lighting,weather,landscape,paused,still]);
  const targetsRef = useRef({ lighting, weather, landscape, paused, still });
  targetsRef.current = { lighting, weather, landscape, paused, still };
  useEffect(() => {
    const hostEl = hostRef.current;
    const canvas = canvasRef.current;
    if (!hostEl || !canvas) return;
    const options:WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    };
    // Let the browser flag slow WebGL before the first expensive panorama.
    // No GPU identifiers are read or persisted. Keep slow contexts functional.
    const accelerated=canvas.getContext('webgl',{...options,failIfMajorPerformanceCaveat:true});
    const gl = accelerated || canvas.getContext('webgl',options) ||
      canvas.getContext('experimental-webgl',options) as WebGLRenderingContext|null;
    if (!gl) return;
    let constrained = !accelerated;
    let slowFrames = 0;
    let lastTick = 0;
    let lastInput = -Infinity;
    const interaction = () => { lastInput = performance.now(); };
    let contextLost = false;
    let p1Prog: WebGLProgram | null = null;
    let p2Prog: WebGLProgram | null = null;
    let quadBuf: WebGLBuffer | null = null;
    let fbo: WebGLFramebuffer | null = null;
    let fboTex: WebGLTexture | null = null;
    let fboW = 2;
    let fboH = 2;
    let curW = 0;
    let curH = 0;
    const textBox: [number, number, number, number] = [0.56, 0.28, 0.88, 0.68];
    const shelfBox: [number, number, number, number] = [0.14, 0.16, 0.48, 0.64];
    const allocFbo = (w: number, h: number) => {
      fboW = Math.max(2, Math.round(w * 0.62));
      fboH = Math.max(2, Math.round(h * 0.62));
      if (!fboTex) fboTex = gl.createTexture();
      if (!fbo) fbo = gl.createFramebuffer();
      if (!fboTex || !fbo) return;
      configureNpotRgbaFbo(gl, fbo, fboTex, fboW, fboH);
    };
    type LocMap = Record<string, WebGLUniformLocation | null>;
    let p1Locs: LocMap = {};
    let p2Locs: LocMap = {};
    let p1APos = -1;
    let p2APos = -1;
    const mapLocs = (prog: WebGLProgram, names: string[]): LocMap => {
      const out: LocMap = {};
      for (const n of names) out[n] = gl.getUniformLocation(prog, n);
      return out;
    };
    const initGpuResources = () => {
      fbo = null;
      fboTex = null;
      quadBuf = null;
      p1Prog = compileWebglProgram(gl, QUAD_VERTEX_SHADER, PANORAMA_FRAGMENT_SHADER);
      p2Prog = compileWebglProgram(gl, QUAD_VERTEX_SHADER, COMPOSITOR_FRAGMENT_SHADER);
      if (!p1Prog || !p2Prog) return false;
      p1APos = gl.getAttribLocation(p1Prog, 'aPos');
      p2APos = gl.getAttribLocation(p2Prog, 'aPos');
      p1Locs = mapLocs(p1Prog, [
        'uResolution', 'uTime', 'uPointer', 'uIsNight', 'uDuskFactor', 'uSunPos',
        'uSkyZenith', 'uSkyMid', 'uSkyHorizon', 'uSunColor', 'uLandFar', 'uLandMid',
        'uLandNear', 'uMistColor', 'uBeaconColor', 'uCanvasColor', 'uWeatherDim',
        'uLandWeightsA', 'uLandWeightsB'
      ]);
      p2Locs = mapLocs(p2Prog, [
        'uSceneTex', 'uResolution', 'uTime', 'uSunColor', 'uMistColor',
        'uCanvasColor', 'uRainMix', 'uSnowMix', 'uTextSafeBox', 'uShelfSafeBox'
      ]);
      quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      curW = 0;
      curH = 0;
      return true;
    };
    if (!initGpuResources()) return;
    let forceFboRedraw = true;
    const syncSize = (force = false) => {
      if (contextLost) return;
      const rawW = Math.max(1, hostEl.clientWidth);
      const rawH = Math.max(1, hostEl.clientHeight);
      measureHeroUvSafeBoxes(hostEl, textBox, shelfBox);
      // The Android address bar and gesture inset can change together.
      // Keep a single allocation through that motion. Compare against the
      // allocated size so successive small resizes cannot drift indefinitely.
      const tolerance = rawW <= 760 && rawH > rawW
        ? Math.max(64, Math.min(160, curH * .22)) : 64;
      if (!force && curW > 0 && rawW === curW && Math.abs(rawH - curH) < tolerance) return;
      curW = rawW;
      curH = rawH;
      const dpr = Math.min(Math.sqrt((constrained ? 540000 : 1800000)/(rawW*rawH)), window.devicePixelRatio || 1, rawW <= 640 ? 1.25 : 1.5);
      const pw = Math.max(2, Math.round(rawW * dpr));
      const ph = Math.max(2, Math.round(rawH * dpr));
      // Browser chrome can emit resize with no change in the backing store.
      // Never clear the scene in that case; a restored context still needs a new FBO.
      if (fbo && canvas.width === pw && canvas.height === ph) return;
      canvas.width = pw;
      canvas.height = ph;
      allocFbo(pw, ph);
      forceFboRedraw = true;
    };
    syncSize(true);
    const initL = LIGHTING_PRESETS[targetsRef.current.lighting] || LIGHTING_PRESETS.sunset;
    const sun0 = curW / Math.max(1, curH) < 1.02 ? initL.sunPosMobile : initL.sunPosDesktop;
    const idx0 = LANDSCAPE_PRESETS[targetsRef.current.landscape]?.index ?? 1;
    const wVec = [0, 0, 0, 0, 0, 0, 0];
    wVec[idx0] = 1;
    const state = {
      isNight: initL.isNight,
      dusk: initL.duskFactor,
      sunPos: [sun0[0], sun0[1]] as [number, number],
      skyZenith: [...initL.skyZenith] as Rgb3,
      skyMid: [...initL.skyMid] as Rgb3,
      skyHorizon: [...initL.skyHorizon] as Rgb3,
      sunColor: [...initL.sunColor] as Rgb3,
      landFar: [...initL.landFar] as Rgb3,
      landMid: [...initL.landMid] as Rgb3,
      landNear: [...initL.landNear] as Rgb3,
      mistColor: [...initL.mistColor] as Rgb3,
      beaconColor: [...initL.beaconColor] as Rgb3,
      canvasColor: [...initL.canvasColor] as Rgb3,
      rain: targetsRef.current.weather === 'rain' ? 1 : 0,
      snow: targetsRef.current.weather === 'snow' ? 1 : 0,
      weights: wVec
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      markedReady = false;
      fbo = null; fboTex = null; quadBuf = null; p1Prog = null; p2Prog = null;
      setWebglReady(false);
    };
    const onContextRestored = () => {
      contextLost = false;
      if (initGpuResources()) { syncSize(true); wake.current(); }
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    const inputs = ['scroll'];
    inputs.forEach(type => window.addEventListener(type, interaction, { passive: true, capture: type === 'scroll' }));
    const onWinResize = () => {syncSize(); wake.current();};
    window.addEventListener('resize', onWinResize);
    // A late font or a new title can shift the caption by just a few pixels.
    // Keep those layout changes separate from browser chrome resize noise.
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(entries => {
      if (entries.some(entry => entry.target.matches('.kv-info, .kv-rail'))) forceFboRedraw = true;
      syncSize();
      wake.current();
    }) : null;
    ro?.observe(hostEl);
    hostEl.parentElement?.querySelectorAll('.kv-info,.kv-rail,.showcase-editorial-copy,.crystal-shelf-unit,.open-sanctuary-triad')
      .forEach(el=>ro?.observe(el));
    let inView = true;
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => { inView = entries[0]?.isIntersecting ?? true; if(inView) wake.current(); }, { threshold: 0.02 })
      : null;
    if (io) io.observe(hostEl);
    const reducedMq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let rafId = 0;
    let markedReady = false;
    let lastFrameMs = 0;
    let lastPass1Ms = -999;
    let staticRenderedKey = '';
    let sceneTime = 0;
    const drawQuad = (loc: number) => {
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const tick = (now: number) => {

      if (contextLost || !p1Prog || !p2Prog || !fbo || !fboTex) return;
      if (!inView || document.hidden || targetsRef.current.paused) return;
      // Measure browser frame spacing independently from the deliberately
      // low weather cadence. A slow scroll must also trigger the fallback.
      const frameGap = now - lastTick;
      lastTick = now;
      const tgt = targetsRef.current;
      const isReduced = tgt.still || Boolean(reducedMq?.matches);
      if (!isReduced) rafId = requestAnimationFrame(tick);
      const stateKey = `${tgt.lighting}|${tgt.weather}|${tgt.landscape}|${curW}x${curH}`;
      if (isReduced && markedReady && staticRenderedKey === stateKey && !forceFboRedraw) return;
      if (!isReduced && markedReady && !forceFboRedraw) {
        // Let the shelf own the frame budget while input is in flight.
        // Settings, resize and context recovery always bypass this pause.
        const scrolling = now - lastInput < 175;
        const elapsed = now - lastFrameMs;
        if (!constrained) {
          if (frameGap > 46 && frameGap < 500) slowFrames += 2;
          else slowFrames = frameGap >= 500 ? 0 : Math.max(0, slowFrames - 1);
          if (slowFrames >= 8) {
            constrained = true;
            syncSize(true);
          }
        }
        if (!forceFboRedraw && elapsed < (scrolling ? (constrained ? 155 : 105) : constrained ? 110 : 48)) return;
      }
      // Never jump ahead by the duration of a drag or a hidden tab.
      sceneTime += Math.min(constrained ? 180 : 80, Math.max(0, now - lastFrameMs)) / 1000;
      lastFrameMs = now;
      const lSpec = LIGHTING_PRESETS[tgt.lighting] || LIGHTING_PRESETS.sunset;
      const sunT = canvas.width / Math.max(1, canvas.height) < 1.02 ? lSpec.sunPosMobile : lSpec.sunPosDesktop;
      const k = isReduced ? 1 : 0.25;
      let moving = false;
      const stepScalar = (cur: number, target: number) => {
        const d = target - cur;
        if (Math.abs(d) > 0.002) moving = true;
        return cur + d * k;
      };
      state.isNight = stepScalar(state.isNight, lSpec.isNight);
      state.dusk = stepScalar(state.dusk, lSpec.duskFactor);
      state.sunPos[0] = stepScalar(state.sunPos[0], sunT[0]);
      state.sunPos[1] = stepScalar(state.sunPos[1], sunT[1]);
      const pairs: [Rgb3, readonly [number, number, number]][] = [
        [state.skyZenith, lSpec.skyZenith], [state.skyMid, lSpec.skyMid], [state.skyHorizon, lSpec.skyHorizon],
        [state.sunColor, lSpec.sunColor], [state.landFar, lSpec.landFar], [state.landMid, lSpec.landMid],
        [state.landNear, lSpec.landNear], [state.mistColor, lSpec.mistColor],
        [state.beaconColor, lSpec.beaconColor], [state.canvasColor, lSpec.canvasColor]
      ];
      for (let i = 0; i < pairs.length; i++) if (lerpRgb3(pairs[i][0], pairs[i][1], k)) moving = true;
      state.rain = stepScalar(state.rain, tgt.weather === 'rain' ? 1 : 0);
      state.snow = stepScalar(state.snow, tgt.weather === 'snow' ? 1 : 0);
      const activeIdx = LANDSCAPE_PRESETS[tgt.landscape]?.index ?? 1;
      for (let i = 0; i < 7; i++) {
        const tw = i === activeIdx ? 1 : 0;
        if (Math.abs(tw - state.weights[i]) > 0.003) moving = true;
        state.weights[i] += (tw - state.weights[i]) * (isReduced ? 1.0 : 0.12);
      }
      const tSec = isReduced ? 2.5 : sceneTime;
      if (forceFboRedraw || moving || (now - lastInput >= 175 && now - lastPass1Ms >= (constrained ? 600 : 240))) {
        lastPass1Ms = now;
        forceFboRedraw = false;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, fboW, fboH);
        gl.useProgram(p1Prog);
        gl.uniform2f(p1Locs.uResolution, fboW, fboH);
        gl.uniform1f(p1Locs.uTime, tSec);
        gl.uniform2f(p1Locs.uPointer, 0, 0);
        gl.uniform1f(p1Locs.uIsNight, state.isNight);
        gl.uniform1f(p1Locs.uDuskFactor, state.dusk);
        gl.uniform2f(p1Locs.uSunPos, state.sunPos[0], state.sunPos[1]);
        gl.uniform3fv(p1Locs.uSkyZenith, state.skyZenith);
        gl.uniform3fv(p1Locs.uSkyMid, state.skyMid);
        gl.uniform3fv(p1Locs.uSkyHorizon, state.skyHorizon);
        gl.uniform3fv(p1Locs.uSunColor, state.sunColor);
        gl.uniform3fv(p1Locs.uLandFar, state.landFar);
        gl.uniform3fv(p1Locs.uLandMid, state.landMid);
        gl.uniform3fv(p1Locs.uLandNear, state.landNear);
        gl.uniform3fv(p1Locs.uMistColor, state.mistColor);
        gl.uniform3fv(p1Locs.uBeaconColor, state.beaconColor);
        gl.uniform3fv(p1Locs.uCanvasColor, state.canvasColor);
        gl.uniform1f(p1Locs.uWeatherDim, Math.max(state.rain, state.snow));
        gl.uniform4f(p1Locs.uLandWeightsA, state.weights[0], state.weights[1], state.weights[2], state.weights[3]);
        gl.uniform3f(p1Locs.uLandWeightsB, state.weights[4], state.weights[5], state.weights[6]);
        drawQuad(p1APos);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(p2Prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboTex);
      gl.uniform1i(p2Locs.uSceneTex, 0);
      gl.uniform2f(p2Locs.uResolution, canvas.width, canvas.height);
      gl.uniform1f(p2Locs.uTime, tSec);
      gl.uniform3fv(p2Locs.uSunColor, state.sunColor);
      gl.uniform3fv(p2Locs.uMistColor, state.mistColor);
      gl.uniform3fv(p2Locs.uCanvasColor, state.canvasColor);
      gl.uniform1f(p2Locs.uRainMix, state.rain);
      gl.uniform1f(p2Locs.uSnowMix, state.snow);
      gl.uniform4f(p2Locs.uTextSafeBox, textBox[0], textBox[1], textBox[2], textBox[3]);
      gl.uniform4f(p2Locs.uShelfSafeBox, shelfBox[0], shelfBox[1], shelfBox[2], shelfBox[3]);
      drawQuad(p2APos);
      staticRenderedKey = stateKey;
      if (!markedReady) {
        markedReady = true;
        setWebglReady(true);
      }
    };
    const refresh = () => {
      forceFboRedraw = true;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    };
    wake.current = refresh;
    reducedMq?.addEventListener('change',refresh);
    document.addEventListener('visibilitychange',refresh);
    refresh();
    return () => {
      cancelAnimationFrame(rafId);
      wake.current = ()=>{};
      reducedMq?.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      inputs.forEach(type => window.removeEventListener(type, interaction, type === 'scroll'));
      window.removeEventListener('resize', onWinResize);
      ro?.disconnect();
      if (io) io.disconnect();
      if (fbo) gl.deleteFramebuffer(fbo);
      if (fboTex) gl.deleteTexture(fboTex);
      if (quadBuf) gl.deleteBuffer(quadBuf);
      if (p1Prog) gl.deleteProgram(p1Prog);
      if (p2Prog) gl.deleteProgram(p2Prog);
    };
  }, []);
  const fb = LIGHTING_PRESETS[lighting] || LIGHTING_PRESETS.sunset;
  return (
    <div className="hero-atmosphere-canvas" ref={hostRef} aria-hidden="true">
      <canvas ref={canvasRef} className={`three-plaster-stage ${webglReady ? 'is-ready' : ''}`} />
      {!webglReady && (
        <div
          className="frameless-atmosphere-fallback"
          style={{
            '--sky-start':fb.skyZenithHex, '--sky-mid':fb.skyMidHex,
            '--sky-end':fb.skyHorizonHex, '--paper':fb.canvasHex,
            '--light-x':fb.sunPosDesktop[0]*100+'%', '--light-y':(1-fb.sunPosDesktop[1])*100+'%',
            '--light-phone-x':fb.sunPosMobile[0]*100+'%', '--light-phone-y':(1-fb.sunPosMobile[1])*100+'%'
          } as React.CSSProperties}
        />
      )}
      <div className="hero-bottom-canvas-seam" />
    </div>
  );
};
