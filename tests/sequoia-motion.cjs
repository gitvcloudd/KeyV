// Run from the repository root, after building. Compare like-for-like machines.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function sample(page, rail, kind, pass) {
  await page.evaluate(() => {
    const stats = window.sample = {frames: [], long: []};
    let last = performance.now();
    stats.observer = new PerformanceObserver(list => {
      stats.long.push(...list.getEntries().map(entry => entry.duration));
    });
    stats.observer.observe({entryTypes:['longtask']});
    function frame(t) {
      if (t > last) stats.frames.push(t - last);
      last = t;
      stats.id = requestAnimationFrame(frame);
    }
    frame(last);
  });
  for (let k = 0; k < 36; k++) {
    const x = 260 + 920 * (pass % 2 ? k : 35 - k) / 35;
    await page.mouse.move(x, kind === 'sky' ? 185 : rail.y + rail.height * .64);
    if (kind === 'wheel' && k % 9 === 0) await page.mouse.wheel(k < 18 ? 100 : -100, 0);
  }
  await page.waitForTimeout(450);
  return page.evaluate(() => {
    const {id, observer, frames, long} = window.sample;
    cancelAnimationFrame(id);
    observer.disconnect();
    frames.sort((a,b) => a-b);
    const quantile = q => Number(frames[Math.floor(frames.length*q)]?.toFixed(1));
    return {frames: frames.length, median: quantile(.5), p95: quantile(.95),
      over50: frames.filter(t => t>50).length, longTaskMs: long.reduce((a,b) => a+b,0)};
  });
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.KEYV_BROWSER_EXECUTABLE, args:['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || 'dist/KeyV-preview.html')).href);
    await page.waitForTimeout(1800);
    await page.screenshot();
    const rail = await page.locator('.kv-rail').boundingBox();
    console.log(browser.version(), rail, await page.locator('canvas').first().evaluate(c => c.width));
    for (const kind of ['sky','rail','wheel']) {
      for (let pass=0; pass<3; pass++) console.log(kind,pass+1,await sample(page,rail,kind,pass));
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => {console.error(error); process.exitCode=1;});
