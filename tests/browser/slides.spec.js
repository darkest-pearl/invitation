import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });

const current = '.scene-progress [aria-current="step"]';

async function open(page, locale, action = '.instant-open') {
  await page.goto('/');
  if (locale === 'en') await page.locator('.language-toggle').click();
  await page.locator(action).click();
  await expect(page.locator(current)).toHaveAttribute('aria-controls', 'invitation', { timeout: 12000 });
  await page.evaluate(() => document.fonts.ready);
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
        function sample(time) {
          const elapsed = performance.now() - start;
          const id = active();
          frames.push({
            id, time, elapsed,
            out: outgoing.getBoundingClientRect().left / innerWidth,
            into: incoming.getBoundingClientRect().left / innerWidth,
            fixed: positions().every((x, i) => Math.abs(x - origin[i]) < 1),
            visible: [outgoing, incoming].every(el => getComputedStyle(el).visibility === 'visible'),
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
  expect(Math.abs(end.into)).toBeLessThan(.01);
  expect(frames.every(frame => frame.fixed)).toBe(true);
  return frames;
}

function expectSlide(frames, sign) {
  const elapsed = Math.round(frames.at(-1).elapsed);
  // As with the opening, report wall time separately from delays over the 100 ms frame cap.
  const gaps = frames.slice(1).map((frame, i) => frame.time - frames[i].time);
  const active = Math.round(gaps.reduce((sum, gap) => sum + Math.min(gap, 100), 0));
  const middle = frames.filter(({ out, into }) =>
    sign * out > .05 && sign * out < .95 && -sign * into > .05 && -sign * into < .95);
  console.log('Slide to', frames.at(-1).id, { elapsed, active, samples: frames.length, intermediate: middle.length });
  expect(elapsed).toBeGreaterThanOrEqual(1120);
  expect(elapsed).toBeLessThan(5000);
  expect(active).toBeGreaterThanOrEqual(1080);
  expect(active).toBeLessThan(1600);
  expect(middle.every(frame => frame.visible)).toBe(true);
  expect(new Set(middle.map(frame => Math.round(frame.out * 100))).size).toBeGreaterThan(5);
  expect(new Set(middle.map(frame => Math.round(frame.into * 100))).size).toBeGreaterThan(5);
  expect(sign * (middle.at(-1).out - middle[0].out)).toBeGreaterThan(.5);
  expect(sign * (middle.at(-1).into - middle[0].into)).toBeGreaterThan(.5);
}

for (const [locale, sign] of [['ar', 1], ['en', -1]]) {
  test(locale + ' next and previous slide together and ignore rapid extra clicks', async ({ page }) => {
    await open(page, locale);
    const next = await page.locator('.scene-forward').boundingBox();
    const forward = await observe(page, 'countdown', () =>
      page.mouse.click(next.x + next.width / 2, next.y + next.height / 2, { clickCount: 3 }));
    expectSlide(forward, sign);
    const back = await observe(page, 'invitation', () => page.locator('.scene-back').click());
    expectSlide(back, -sign);
  });

  test(locale + ' keyboard, swipe and nonadjacent progress selection share the same motion', async ({ page }) => {
    await open(page, locale);
    const key = locale === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    expectSlide(await observe(page, 'countdown', () => page.keyboard.press(key), 'keydown'), sign);
    await expect(page.locator('#countdown-title')).toBeFocused();
    const countdown = page.locator('#countdown');
    const start = { identifier: 0, clientX: 195, clientY: 300 };
    const end = { ...start, clientX: 195 + sign * 120 };
    const swipe = await observe(page, 'location', async () => {
      await countdown.dispatchEvent('touchstart', { touches: [start], changedTouches: [start] });
      await countdown.dispatchEvent('touchend', { touches: [], changedTouches: [end] });
    }, 'touchend');
    expectSlide(swipe, sign);
    const dot = page.locator('.scene-progress [aria-controls="invitation"]');
    expectSlide(await observe(page, 'invitation', () => dot.click()), -sign);
  });
}

test('reduced motion skips slides until the guest explicitly chooses playback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const next = () => page.locator('.scene-forward').click();
  await open(page, 'ar');
  const frames = await observe(page, 'countdown', next);
  expect(frames.at(-1).elapsed).toBeLessThan(500);
  expect(frames.every(frame => Math.abs(frame.into) < .01)).toBe(true);
  await open(page, 'ar', '.motion-opt-in');
  expectSlide(await observe(page, 'countdown', next), 1);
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
