import { expect, test } from '@playwright/test';
import { wedding } from '../../src/wedding.config.js';

async function expectNoOverflow(page) {
  const overflow = await page.evaluate(async () => {
    await document.fonts.ready;
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
}

test('tapping the seal still opens the card if animation events are unavailable', async ({ page }) => {
  await page.goto('/');
  await page.addStyleTag({ content: '* { animation: none !important }' });
  await page.locator('.seal').click();
  await expect(page.locator('#hero-title')).toBeFocused({ timeout: 1000 });
});

test('keyboard opens once, follows the invitation and restores focus on replay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const open = page.getByRole('button', { name: wedding.cover.action });
  await expect(open).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(open).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(open).toBeDisabled();
  await page.keyboard.press('Enter');
  await expect(page.locator('#hero-title')).toBeFocused();
  await expect(page.locator('#invitation')).toHaveCount(1);

  await page.getByRole('link', { name: wedding.hero.discover }).press('Enter');
  await expect(page.locator('#countdown')).toBeInViewport();
  await page.getByRole('button', { name: wedding.details.replay }).press('Enter');
  await expect(open).toBeFocused();
  await expect(open).toBeInViewport();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('Space');
  await expect(page.locator('#hero-title')).toBeFocused({ timeout: 1000 });
});

for (const [width, height] of [[320, 568], [375, 812], [390, 844], [430, 932], [1440, 900]]) {
  test.describe(`${width}×${height}`, () => {
    const mobile = width < 768;
    test.use({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });

    test('preview fits, loads locally and keeps responses disabled', async ({ page, baseURL }) => {
      const problems = [];
      page.on('pageerror', error => problems.push(error.message));
      page.on('console', message => {
        if (message.type() === 'error') problems.push(message.text());
      });
      page.on('response', response => {
        if (response.status() >= 400) problems.push(response.url());
      });
      page.on('request', request => {
        const url = new URL(request.url());
        if (url.protocol === 'data:' || url.protocol === 'blob:') return;
        if (url.origin !== new URL(baseURL).origin || request.method() !== 'GET') {
          problems.push(request.method() + ' ' + url.origin);
        }
      });

      await page.goto('/');
      await expect(page).toHaveTitle(/Wedding Invitation/i);
      const open = page.getByRole('button', { name: wedding.cover.action });
      await expect(open).toBeInViewport();
      await expectNoOverflow(page);
      if (mobile) await page.locator('.seal').tap();
      else await open.click();
      await expect(page.locator('#hero-title')).toBeFocused({ timeout: 1000 });
      await expect(page.locator('[lang="ar"][dir="rtl"]')).toHaveText(wedding.blessing.arabic);
      await expect(page.locator('#rsvp button')).toBeDisabled();
      await expect(page.locator('#rsvp input:enabled')).toHaveCount(0);
      await expect(page.locator('#location a')).toHaveCount(0);
      await expect(page.locator('#gallery')).toContainText(wedding.details.galleryPending);
      await expectNoOverflow(page);
      await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
      await expectNoOverflow(page);
      expect(problems).toEqual([]);
    });
  });
}
