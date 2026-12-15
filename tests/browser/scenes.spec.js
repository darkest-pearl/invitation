import { expect, test } from '@playwright/test';
import { wedding } from '../../src/wedding.config.js';

const scenes = ['invitation', 'countdown', 'location', 'rsvp', 'closing'];
test.use({ reducedMotion: 'reduce', hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } });

async function expectScene(page, id) {
  await expect(page.locator('nav [aria-current="step"]')).toHaveAttribute('aria-controls', id);
  await expect(page.locator('#' + id)).toBeInViewport();
}

test('navigation reaches every sheet, tracks progress and stops at each end', async ({ page, baseURL }) => {
  const problems = [];
  const origin = new URL(baseURL).origin;
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('request', request => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) && url.origin !== origin) problems.push(url.origin);
  });
  page.on('response', response => {
    if (response.status() >= 400) problems.push(response.url());
  });

  await page.goto('/');
  const open = page.getByRole('button', { name: wedding.cover.action });
  await page.locator('.instant-open').tap();
  const nav = page.getByRole('navigation');
  const previous = nav.locator('.scene-back');
  const next = nav.locator('.scene-forward');
  const progress = nav.locator('.scene-progress button');
  await expect(previous).toBeDisabled();
  await expect(progress).toHaveCount(scenes.length);
  for (const [index, id] of scenes.entries()) {
    await expect(progress.nth(index)).toHaveAttribute('aria-controls', id);
    if (index > 0) await next.tap();
    await expectScene(page, id);
    const overflow = await page.locator('#' + id).evaluate(async section => {
      await document.fonts.ready;
      await Promise.all(Array.from(section.querySelectorAll('img'), img => img.decode()));
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect(overflow, id).toBeLessThanOrEqual(0);
  }
  await expect(next).toBeDisabled();
  await previous.tap();
  await expectScene(page, 'rsvp');
  await progress.nth(2).tap();
  await expectScene(page, 'location');
  await progress.last().tap();
  await expectScene(page, 'closing');
  await page.locator('#closing').getByRole('button', { name: wedding.details.replay }).tap();
  await expect(open).toBeFocused();
  await expect(nav).toHaveCount(0);
  expect(problems).toEqual([]);
});

async function swipe(section, dx, dy = 0) {
  const start = { identifier: 0, clientX: 160, clientY: 280 };
  const end = { identifier: 0, clientX: 160 + dx, clientY: 280 + dy };
  await section.dispatchEvent('touchstart', { touches: [start], changedTouches: [start] });
  await section.dispatchEvent('touchmove', { touches: [end], changedTouches: [end] });
  await section.dispatchEvent('touchend', { touches: [], changedTouches: [end] });
}

test('arrows and horizontal swipes follow reading direction and leave vertical gestures alone', async ({ page }) => {
  await page.goto('/');
  await page.locator('.language-toggle').tap();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.locator('.instant-open').tap();
  await expect(page.locator('#hero-title')).toBeFocused();
  await expectScene(page, 'invitation');
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.keyboard.press('ArrowRight');
  await expectScene(page, 'countdown');
  const countdown = page.locator('#countdown');
  await expect(countdown.getByRole('heading')).toBeFocused();

  // Synthetic touch events cannot scroll natively. Verify that the page neither
  // cancels the gesture nor jumps to another sheet on a mostly vertical drag.
  await page.evaluate(() => {
    for (const type of ['touchstart', 'touchmove', 'touchend']) {
      window.addEventListener(type, event => {
        if (event.defaultPrevented) document.body.dataset.blocked = type;
      }, { once: true });
    }
  });
  const before = await page.evaluate(() => window.scrollY);
  await swipe(countdown, -75, -160);
  expect(await page.locator('body').getAttribute('data-blocked')).toBeNull();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await swipe(countdown, -120);
  await expectScene(page, 'location');
  await swipe(page.locator('#location'), 120);
  await expectScene(page, 'countdown');

  await page.locator('.language-toggle').tap();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.locator('.scene-progress [aria-controls="countdown"]').tap();
  await page.keyboard.press('ArrowLeft');
  await expectScene(page, 'location');
  await page.keyboard.press('ArrowRight');
  await expectScene(page, 'countdown');
  await swipe(countdown, 120);
  await expectScene(page, 'location');
  await swipe(page.locator('#location'), -120);
  await expectScene(page, 'countdown');
});
