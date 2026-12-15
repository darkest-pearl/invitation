import { expect, test } from '@playwright/test';
import { wedding } from '../../src/wedding.config.js';

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: 'no-preference',
});

test('the same invitation rises out of the pocket, settles and replays in RTL', async ({ page }) => {
  await page.goto('/');
  const sheet = page.locator('.hero-sheet');
  const original = await sheet.evaluateHandle(async element => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    await document.fonts.ready;
    return element;
  });
  const nav = page.locator('.scene-navigation');
  const title = page.locator('#hero-title');
  const closedPocket = await page.locator('.envelope-pocket').boundingBox();
  await expect(page.getByRole('link', { name: wedding.hero.discover })).toHaveCount(0);
  await page.locator('.seal').tap();
  await expect(page.locator('.cover')).toHaveAttribute('data-state', 'opening');

  // Seek the entire composition together. Sampling in one task avoids racing
  // the fallback timer under load and checks the moving paper before handoff.
  const frames = await page.evaluate(card => {
    const animations = document.getAnimations();
    const extraction = animations.find(animation => animation.animationName === 'extract-letter');
    const pocket = document.querySelector('.envelope-pocket');
    for (const animation of animations) animation.pause();
    function sample(time) {
      for (const animation of animations) animation.currentTime = time;
      const { top, width } = card.getBoundingClientRect();
      return { top, width, pocketTop: pocket.getBoundingClientRect().top };
    }
    const result = {
      duration: extraction?.effect.getTiming().duration,
      start: sample(0),
      rising: sample(1450),
      clear: sample(2400),
      sameSheet: card === document.querySelector('.hero-sheet'),
      inert: Boolean(card.closest('[inert]')),
      navigation: Boolean(document.querySelector('.scene-navigation')),
      locale: [document.documentElement.lang, document.documentElement.dir],
    };
    for (const animation of animations) animation.finish();
    return result;
  }, original);
  expect(frames.duration).toBeGreaterThanOrEqual(2400);
  expect(frames.duration).toBeLessThanOrEqual(2800);
  expect(frames.sameSheet).toBe(true);
  expect(frames.inert).toBe(true);
  expect(frames.navigation).toBe(false);
  expect(frames.locale).toEqual(['ar', 'rtl']);
  expect(frames.rising.top).toBeLessThan(frames.start.top);
  expect(frames.rising.top).toBeLessThan(frames.rising.pocketTop);
  expect(frames.clear.width).toBeGreaterThan(frames.rising.width);
  expect(frames.clear.pocketTop).toBeGreaterThanOrEqual(844);
  await expect(title).toBeFocused();
  await expect(nav).toBeVisible();
  expect(await sheet.evaluate((element, first) => element === first, original)).toBe(true);
  const settled = await sheet.boundingBox();

  await page.getByRole('button', { name: wedding.details.replay }).press('Enter');
  await expect(page.locator('.cover')).toHaveAttribute('data-state', 'closed');
  await expect(nav).toHaveCount(0);
  expect(await page.locator('.envelope-pocket').boundingBox()).toEqual(closedPocket);
  await page.keyboard.press('Space');
  await expect(page.locator('.cover')).toHaveAttribute('data-state', 'opening');
  await expect(title).toBeFocused();
  await expect(nav).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  expect(await sheet.boundingBox()).toEqual(settled);
});
