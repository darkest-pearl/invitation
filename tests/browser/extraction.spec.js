import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
test.describe.configure({ mode: 'parallel' });

// Observe the actual click and rendered geometry on the browser's real clock.
// The observer never controls the app's timeline or its frame callbacks.
async function observeOpening(page, trigger) {
  await trigger.evaluate(async button => {
    await document.fonts.ready;
    const sheet = document.querySelector('.hero-sheet');
    const seal = document.querySelector('.seal');
    const flap = document.querySelector('.envelope-flap');
    const pocket = document.querySelector('.envelope-pocket');
    const main = document.querySelector('main');
    window.openingTrace = new Promise(resolve => {
      button.addEventListener('click', () => {
        const start = performance.now();
        const frames = [];
        function sample(frameTime) {
          const elapsed = performance.now() - start;
          const { phase, step, renderer } = main.dataset;
          const { top, width } = sheet.getBoundingClientRect();
          const style = getComputedStyle(sheet);
          frames.push({
            elapsed, frameTime, phase, step, renderer, top, width,
            sealTop: seal.getBoundingClientRect().top,
            flapHeight: flap.getBoundingClientRect().height,
            pocketTop: pocket.getBoundingClientRect().top,
            visible: style.visibility === 'visible' && Number(style.opacity) > 0,
            same: sheet === document.querySelector('.hero-sheet'),
            inert: Boolean(sheet.closest('[inert]')),
            navigation: Boolean(document.querySelector('.scene-navigation')),
          });
          if (phase === 'open' || elapsed > 12000) resolve(frames);
          else requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      }, { capture: true, once: true });
    });
  });
  await trigger.click();
  return page.evaluate(() => window.openingTrace);
}

const cases = [
  { name: 'normal seal', selector: '.envelope' },
  { name: 'seal with reduced motion', selector: '.envelope', reduce: true },
  { name: 'explicit play with reduced motion', selector: '.motion-opt-in', reduce: true },
  { name: 'no clipping', selector: '.envelope', flat: 'clip-path' },
  { name: 'no 3D transforms', selector: '.envelope', flat: 'perspective|rotateX|preserve-3d' },
  { name: 'unsupported clipping and 3D', selector: '.envelope', flat: 'clip-path|perspective|rotateX' },
  { name: 'disabled CSS animations', selector: '.envelope', noCSSAnimation: true },
];

for (const scenario of cases) {
  test('real-time extraction: ' + scenario.name, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: scenario.reduce ? 'reduce' : 'no-preference' });
    if (scenario.flat) {
      await page.addInitScript(pattern => {
        const supports = CSS.supports.bind(CSS);
        const missing = new RegExp(pattern, 'i');
        CSS.supports = (...args) => !missing.test(args.join(' ')) && supports(...args);
      }, scenario.flat);
    }
    await page.goto(scenario.flat ? '/?diagnostics=1' : '/');
    if (scenario.noCSSAnimation) {
      await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; animation-duration: 0s !important }' });
    }
    await expect(page.locator('.motion-opt-in')).toBeInViewport();
    await expect(page.locator('.instant-open')).toBeInViewport();
    await expect(page.locator('.opening-diagnostics')).toHaveCount(scenario.flat ? 1 : 0);
    const frames = await observeOpening(page, page.locator(scenario.selector));
    const end = frames.at(-1);
    const opening = frames.slice(0, -1);
    const phases = [...new Set(opening.map(frame => frame.step))];
    const elapsed = Math.round(end.elapsed);
    // Preserve wall time and independently measure delivered frame time.
    // The app deliberately advances by at most 100 ms after a browser stall.
    const gaps = opening.map((frame, i) => frames[i + 1].frameTime - frame.frameTime);
    const active = Math.round(gaps.reduce((sum, gap) => sum + Math.min(gap, 100), 0));
    const maxGap = Math.round(Math.max(...gaps));
    console.log(scenario.name, { elapsed, active, maxGap, observations: opening.length, phases });
    expect(end.phase).toBe('open');
    expect(elapsed).toBeGreaterThanOrEqual(4450);
    expect(elapsed).toBeLessThan(12000);
    expect(active).toBeGreaterThanOrEqual(4350);
    expect(active).toBeLessThan(5000);
    expect(opening.length).toBeGreaterThan(30);
    expect(phases).toEqual(['seal', 'flap', 'lift', 'exit', 'settle']);
    expect(opening.every(frame => frame.phase === 'opening' && frame.inert && !frame.navigation)).toBe(true);
    expect(frames.every(frame => frame.same)).toBe(true);
    expect(opening[0].renderer).toBe(scenario.flat ? 'flat' : 'perspective');
    if (scenario.flat) {
      const info = page.locator('.opening-diagnostics');
      await expect(info).toContainText('Computed duration: 4500 ms');
      await expect(info).toContainText('Fallback: no');
      await expect(info).toContainText('Phase: open');
    }

    const seal = opening.filter(frame => frame.step === 'seal');
    const flap = opening.filter(frame => frame.step === 'flap');
    const lift = opening.filter(frame => frame.step === 'lift');
    const exit = opening.filter(frame => frame.step === 'exit');
    expect(seal.at(-1).sealTop).toBeLessThan(seal[0].sealTop - 10);
    expect(Math.min(...flap.map(frame => frame.flapHeight))).toBeLessThan(flap[0].flapHeight * .5);
    expect(lift.every(frame => frame.visible)).toBe(true);
    expect(new Set(lift.map(frame => Math.round(frame.top))).size).toBeGreaterThan(8);
    expect(new Set(opening.map(frame => Math.round(frame.width))).size).toBeGreaterThan(8);
    expect(lift.at(-1).top).toBeLessThan(opening[0].top - 30);
    expect(lift.at(-1).top).toBeLessThan(lift.at(-1).pocketTop);
    expect(end.width).toBeGreaterThan(opening[0].width * 1.2);
    expect(new Set(exit.map(frame => Math.round(frame.pocketTop))).size).toBeGreaterThan(8);
    expect(opening.at(-1).pocketTop).toBeGreaterThanOrEqual(page.viewportSize().height);
    await expect(page.locator('#hero-title')).toBeFocused();
    await expect(page.locator('.scene-navigation')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });
}

for (const reducedMotion of ['no-preference', 'reduce']) {
  test('instant opening is an explicit choice: ' + reducedMotion, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    const frames = await observeOpening(page, page.locator('.instant-open'));
    expect(frames.at(-1).phase).toBe('open');
    expect(frames.at(-1).elapsed).toBeLessThan(1000);
    expect(frames.some(frame => frame.phase === 'opening')).toBe(false);
    await expect(page.locator('#hero-title')).toBeFocused();
  });
}
