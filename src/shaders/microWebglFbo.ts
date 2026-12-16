import { Rgb3 } from './atmosphereConfigs';

export function compileWebglProgram(
  gl: WebGLRenderingContext,
  vsSrc: string,
  fsSrc: string
): WebGLProgram | null {
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export function lerpRgb3(cur: Rgb3, tgt: Readonly<Rgb3>, k: number): boolean {
  const dx = tgt[0] - cur[0];
  const dy = tgt[1] - cur[1];
  const dz = tgt[2] - cur[2];
  cur[0] += dx * k;
  cur[1] += dy * k;
  cur[2] += dz * k;
  return Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 0.003;
}

/**
 * Measures live DOM coordinates of `.showcase-editorial-copy` and `.crystal-shelf-unit`
 * into normalized WebGL UV boxes `[minX, minY, maxX, maxY]` for weather attenuation only.
 */
export function measureHeroUvSafeBoxes(
  hostEl: HTMLElement,
  textBox: [number, number, number, number],
  shelfBox: [number, number, number, number]
): void {
  const heroSection = hostEl.parentElement;
  if (!heroSection) return;
  const hr = hostEl.getBoundingClientRect();
  if (hr.width < 10 || hr.height < 10) return;

  const toUvRect = (sel: string, out: [number, number, number, number]) => {
    const el = heroSection.querySelector(sel) as HTMLElement | null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return;
    out[0] = Math.max(0, Math.min(1, (r.left - hr.left) / hr.width));
    out[2] = Math.max(0, Math.min(1, (r.right - hr.left) / hr.width));
    out[1] = Math.max(0, Math.min(1, 1 - (r.bottom - hr.top) / hr.height));
    out[3] = Math.max(0, Math.min(1, 1 - (r.top - hr.top) / hr.height));
  };
  toUvRect('.kv-info,.showcase-editorial-copy', textBox);
  toUvRect('.kv-rail,.crystal-shelf-unit', shelfBox);
}

/**
 * WebGL1 NPOT-safe `RGBA8` offscreen framebuffer setup (`0.62x DPR`, `CLAMP_TO_EDGE`, `LINEAR`,
 * NO mipmaps — 100% iOS Safari & Android WebView compatible).
 */
export function configureNpotRgbaFbo(
  gl: WebGLRenderingContext,
  fbo: WebGLFramebuffer,
  fboTex: WebGLTexture,
  fboW: number,
  fboH: number
): void {
  gl.bindTexture(gl.TEXTURE_2D, fboTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fboW, fboH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
