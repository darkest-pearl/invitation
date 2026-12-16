import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });

const current = '.scene-progress [aria-current="step"]';

async function open(page, locale, action = '.envelope') {
  await page.goto('/');
  if (locale === 'en') await page.locator('.language-toggle').click();
  await chooseMotion(page, action);
  await page.evaluate(() => document.fonts.ready);
}

async function chooseMotion(page, action) {
  const instant = action === '.instant-open';
  const trigger = page.locator(action);
  await trigger.evaluate(button => {
    window.journeyOpening = new Promise(resolve => {
      button.addEventListener('click', () => {
        const start = performance.now();
        const phases = new Set();
        const main = document.querySelector('main');
        function sample() {
          const elapsed = performance.now() - start;
          phases.add(main.dataset.step);
          if (main.dataset.phase === 'open' || elapsed > 12000) resolve({ elapsed, phases: [...phases] });
          else requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      }, { capture: true, once: true });
    });
  });
  await trigger.click();
  const { elapsed, phases } = await page.evaluate(() => window.journeyOpening);
  await expect(page.locator('main')).toHaveAttribute('data-motion', instant ? 'instant' : 'cinematic');
  await expect(page.locator(current)).toHaveAttribute('aria-controls', 'invitation');
  if (instant) {
    expect(elapsed).toBeLessThan(500);
    expect(phases).toEqual(['open']);
  } else {
    expect(elapsed).toBeGreaterThanOrEqual(4450);
    expect(phases).toEqual(['seal', 'flap', 'lift', 'exit', 'settle', 'open']);
  }
}

// Listen in capture phase so timings exclude Playwright's actionability checks.
// Sample actual rendered positions, without touching the animation clock.
async function observe(page, to, activate, event = 'click') {
  await page.evaluate(({ current, to, event }) => {
    const active = () => document.querySelector(current)?.getAttribute('aria-controls');
    const from = active();
    const outgoing = document.getElementById(from);
    const incoming = document.getElementById(to);
    const controls = [...document.querySelectorAll('.scene-navigation, .language-toggle, .sound-toggle')];
    const positions = () => controls.flatMap(el => {
      const { x, y } = el.getBoundingClientRect();
      return [x, y];
    });
    const origin = positions();
    window.slideTrace = new Promise(resolve => {
      document.addEventListener(event, () => {
        const start = performance.now();
        const frames = [];
        function geometry(element) {
          const { left, top, width } = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return {
            x: left / innerWidth, y: top / innerHeight, scale: width / innerWidth,
            alpha: Number(style.opacity), visible: style.visibility === 'visible',
          };
        }
        function sample(time) {
          const elapsed = performance.now() - start;
          const id = active();
          frames.push({
            id, time, elapsed,
            out: geometry(outgoing),
            into: geometry(incoming),
            fixed: positions().every((x, i) => Math.abs(x - origin[i]) < 1),
          });
          if (id !== from || elapsed > 5000) resolve(frames);
          else requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      }, { capture: true, once: true });
    });
  }, { current, to, event });
  await activate();
  const frames = await page.evaluate(() => window.slideTrace);
  const end = frames.at(-1);
  expect(end.id).toBe(to);
  expect(Math.abs(end.into.x) + Math.abs(end.into.y)).toBeLessThan(.01);
  expect(end.into.alpha).toBe(1);
  expect(end.into.visible).toBe(true);
  expect(frames.every(frame => frame.fixed)).toBe(true);
  return frames;
}

function expectDuration(frames, duration) {
  const elapsed = Math.round(frames.at(-1).elapsed);
  // As with the opening, report wall time separately from delays over the 100 ms frame cap.
  const gaps = frames.slice(1).map((frame, i) => frame.time - frames[i].time);
  const active = Math.round(gaps.reduce((sum, gap) => sum + Math.min(gap, 100), 0));
  console.log('Transition to', frames.at(-1).id, { elapsed, active, duration, samples: frames.length });
  expect(elapsed).toBeGreaterThanOrEqual(duration - 80);
  expect(elapsed).toBeLessThan(5000);
  expect(active).toBeGreaterThanOrEqual(duration - 120);
  expect(active).toBeLessThan(duration + 400);
}

function expectSlide(frames, axis, sign) {
  expectDuration(frames, axis === 'y' ? 1450 : 1300);
  const middle = frames.filter(({ out, into }) =>
    sign * out[axis] > .05 && sign * out[axis] < .95 && -sign * into[axis] > .05 && -sign * into[axis] < .95);
  for (const layer of ['out', 'into']) {
    expect(middle.every(frame => frame[layer].visible)).toBe(true);
    const positions = middle.map(frame => frame[layer][axis]);
    expect(new Set(positions.map(x => Math.round(x * 100))).size).toBeGreaterThan(5);
    expect(sign * (positions.at(-1) - positions[0])).toBeGreaterThan(.5);
  }
}

function expectFade(frames, sequential = false) {
  expectDuration(frames, sequential ? 1750 : 1500);
  const fading = frames.filter(({ out }) => out.alpha > .05 && out.alpha < .95);
  const appearing = frames.filter(({ into }) => into.alpha > .05 && into.alpha < .95);
  expect(fading.length).toBeGreaterThan(3);
  expect(appearing.length).toBeGreaterThan(3);
  expect(fading[0].out.alpha - fading.at(-1).out.alpha).toBeGreaterThan(.5);
  expect(appearing.at(-1).into.alpha - appearing[0].into.alpha).toBeGreaterThan(.5);
  if (sequential) {
    expect(fading.at(-1).elapsed).toBeLessThan(appearing[0].elapsed);
  } else {
    expect(fading.some(({ into }) => into.alpha > .2 && into.alpha < .8)).toBe(true);
    expect(Math.min(...frames.map(frame => frame.into.scale))).toBeCloseTo(.965, 2);
    expect(appearing.at(-1).into.scale - appearing[0].into.scale).toBeGreaterThan(.01);
    expect(frames.at(-1).into.scale).toBeCloseTo(1, 2);
  }
}

for (const [locale, sign] of [['ar', 1], ['en', -1]]) {
  test(locale + ' next and previous slide together and ignore rapid extra clicks', async ({ page }) => {
    await open(page, locale);
    const next = await page.locator('.scene-forward').boundingBox();
    const forward = await observe(page, 'countdown', () =>
      page.mouse.click(next.x + next.width / 2, next.y + next.height / 2, { clickCount: 3 }));
    expectSlide(forward, 'y', -1);
    const back = await observe(page, 'invitation', () => page.locator('.scene-back').click());
    expectSlide(back, 'y', 1);
  });

  test(locale + ' keyboard, swipe and progress selection respect the chapter choreography', async ({ page }) => {
    test.setTimeout(50000);
    await open(page, locale);
    const key = locale === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    expectSlide(await observe(page, 'countdown', async () => {
      await page.keyboard.press(key);
      await page.keyboard.press(key);
    }, 'keydown'), 'y', -1);
    await expect(page.locator('#countdown-title')).toBeFocused();
    const countdown = page.locator('#countdown');
    const start = { identifier: 0, clientX: 195, clientY: 300 };
    const end = { ...start, clientX: 195 + sign * 120 };
    const swipe = await observe(page, 'location', async () => {
      for (let i = 0; i < 2; i++) {
        await countdown.dispatchEvent('touchstart', { touches: [start], changedTouches: [start] });
        await countdown.dispatchEvent('touchend', { touches: [], changedTouches: [end] });
      }
    }, 'touchend');
    expectFade(swipe);
    const previous = () => page.locator('.scene-back').click();
    const next = () => page.locator('.scene-forward').click();
    expectFade(await observe(page, 'countdown', previous));
    expectFade(await observe(page, 'location', next));
    expectSlide(await observe(page, 'rsvp', next), 'x', sign);
    expectFade(await observe(page, 'closing', next), true);
    expectFade(await observe(page, 'rsvp', previous), true);
    expectSlide(await observe(page, 'location', previous), 'x', -sign);
    const dot = page.locator('.scene-progress [aria-controls="invitation"]');
    expectFade(await observe(page, 'invitation', () => dot.click()));
  });
}

test('a chapter accepts independent style and duration overrides', async ({ page }) => {
  test.skip(Boolean(process.env.OWNER_PREVIEW), 'Configuration fixture for the generic build');
  await page.route('/', async route => {
    const response = await route.fetch();
    const settings = { transitions: { countdown: { type: 'horizontal', durationMs: 1800 } } };
    const tag = '<script id="owner-settings" type="application/json">' + JSON.stringify(settings) + '</script>';
    await route.fulfill({ response, body: (await response.text()).replace('</head>', tag + '</head>') });
  });
  await open(page, 'ar');
  const next = () => page.locator('.scene-forward').click();
  const frames = await observe(page, 'countdown', next);
  expectDuration(frames, 1800);
  expect(frames.some(frame => frame.out.x > .25 && frame.into.x < -.25)).toBe(true);
  expect(frames.every(frame => frame.out.y === 0 && frame.into.y === 0)).toBe(true);
  expectFade(await observe(page, 'location', next));
});

for (const locale of ['ar', 'en']) {
  for (const action of ['.envelope', '.motion-opt-in']) {
    test(locale + ' ' + action + ' keeps the full journey cinematic with reduced motion', async ({ page }) => {
      test.setTimeout(45000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, locale, action);
      const next = () => page.locator('.scene-forward').click();
      expectSlide(await observe(page, 'countdown', next), 'y', -1);
      expectFade(await observe(page, 'location', next));
      expectSlide(await observe(page, 'rsvp', next), 'x', locale === 'ar' ? 1 : -1);
      expectFade(await observe(page, 'closing', next), true);
      await expect(page.locator('main')).toHaveAttribute('data-motion', 'cinematic');
      await page.locator('#closing button').click();
      await expect(page.locator('main')).toHaveAttribute('data-motion', 'cinematic');
      await chooseMotion(page, '.instant-open');
    });
  }
}

for (const reducedMotion of ['reduce', 'no-preference']) {
  test('instant choice removes all chapter motion under ' + reducedMotion, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await open(page, reducedMotion === 'reduce' ? 'ar' : 'en', '.instant-open');
    for (const scene of ['countdown', 'location', 'rsvp', 'closing']) {
      const frames = await observe(page, scene, () => page.locator('.scene-forward').click());
      expect(frames.at(-1).elapsed).toBeLessThan(500);
      expect(frames.every(({ id, into }) => id === scene && into.alpha === 1 && into.scale === 1)).toBe(true);
      expect(await page.locator('main').evaluate(main => main.getAnimations({ subtree: true }).length)).toBe(0);
    }
    await expect(page.locator('main')).toHaveAttribute('data-motion', 'instant');
    await page.locator('#closing button').click();
    await expect(page.locator('main')).toHaveAttribute('data-motion', 'instant');
    await chooseMotion(page, '.envelope');
    expectSlide(await observe(page, 'countdown', () => page.locator('.scene-forward').click()), 'y', -1);
  });
}

test('diagnostics distinguish OS preference, explicit mode, live and completed transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?diagnostics=1');
  const info = page.locator('.opening-diagnostics');
  await expect(info).toContainText('Reduced motion: true');
  await expect(info).toContainText('Motion mode: unselected');
  await chooseMotion(page, '.envelope');
  await expect(info).toContainText('Motion mode: cinematic');
  await page.locator('.language-toggle').click();
  if (await page.locator('.sound-toggle').count()) await page.locator('.sound-toggle').click();
  await page.locator('.scene-forward').click();
  await expect(info).toContainText('Current: invitation · Destination: countdown');
  await expect(info).toContainText('Transition: vertical');
  await expect(info).toContainText('Expected: 1450 ms · Actual: running');
  await expect(info).toContainText('Current: countdown');
  await expect(info).toContainText(/Actual: \d+ ms/);
  expect(Number((await info.textContent()).match(/Actual: (\d+) ms/)[1])).toBeGreaterThanOrEqual(1400);
  await expect(info).toContainText('Skip reason: none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(info).toContainText('Reduced motion: false');
  await expect(info).toContainText('Motion mode: cinematic');
  await page.locator('.scene-progress [aria-controls="closing"]').click();
  await expect(page.locator('#closing-title')).toBeFocused();
  await page.locator('#closing button').click();
  await expect(info).toContainText('Motion mode: cinematic');
  await chooseMotion(page, '.instant-open');
  await page.locator('.scene-forward').click();
  await expect(info).toContainText('Motion mode: instant');
  await expect(info).toContainText('Expected: 1450 ms · Actual: 0 ms');
  await expect(info).toContainText('Skip reason: Open without animation');
});

test.describe('short viewport', () => {
  // Use a real wheel event for native scrolling. Synthetic touch events only test the swipe handler.
  test.use({ viewport: { width: 320, height: 400 }, isMobile: false, hasTouch: false });

  test('scrolls vertically within the current card', async ({ page }) => {
    await open(page, 'en');
    const sheet = page.locator('.hero-sheet');
    const top = (await sheet.boundingBox()).y;
    await page.mouse.move(160, 180);
    await page.mouse.wheel(0, 140);
    await expect.poll(async () => (await sheet.boundingBox()).y).toBeLessThan(top - 30);
    await expect(page.locator(current)).toHaveAttribute('aria-controls', 'invitation');
    await expect(page.locator('.scene-navigation')).toBeInViewport();
  });
});
