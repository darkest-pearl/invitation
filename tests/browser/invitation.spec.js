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

test('keyboard opens once, follows the invitation and restores focus on replay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const open = page.getByRole('button', { name: wedding.cover.action });
  await expect(open).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const pocket = page.locator('.envelope-pocket');
  const closedPocket = await pocket.boundingBox();
  await page.keyboard.press('Tab');
  await expect(open).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(open).toBeDisabled();
  await page.keyboard.press('Enter');
  await expect(page.locator('#hero-title')).toBeFocused({ timeout: 8000 });
  await expect(page.locator('#invitation')).toHaveCount(1);
  const sheet = page.locator('.hero-sheet');
  const settled = await sheet.boundingBox();

  await page.getByRole('link', { name: wedding.hero.discover }).press('Enter');
  await expect(page.locator('#countdown-title')).toBeFocused();
  await expect(page.locator('#countdown')).toBeInViewport();
  await page.locator('.scene-progress [aria-controls="closing"]').press('Enter');
  await expect(page.locator('#closing-title')).toBeFocused();
  await page.getByRole('button', { name: wedding.details.replay }).press('Enter');
  await expect(open).toBeFocused();
  await expect(open).toBeInViewport();
  await expect(page.locator('.scene-navigation')).toHaveCount(0);
  expect(await pocket.boundingBox()).toEqual(closedPocket);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('Space');
  await expect(page.locator('.cover')).toHaveAttribute('data-state', 'opening');
  await expect(page.locator('#hero-title')).toBeFocused({ timeout: 8000 });
  expect(await sheet.boundingBox()).toEqual(settled);
});

test('the chosen language survives extraction and both cards carry the attendance notices', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const root = page.locator('html');
  const toggle = page.locator('.language-toggle');
  await expect(root).toHaveAttribute('lang', 'ar');
  await expect(root).toHaveAttribute('dir', 'rtl');
  const arabicTitle = await page.title();
  await toggle.click();
  await expect(root).toHaveAttribute('lang', 'en');
  await expect(root).toHaveAttribute('dir', 'ltr');
  await expect(page).not.toHaveTitle(arabicTitle);
  await page.locator('.seal').click();
  await expect(page.locator('.cover')).toHaveAttribute('data-state', 'opening');
  await expect(root).toHaveAttribute('lang', 'en');
  await expect(page.locator('#hero-title')).toBeFocused({ timeout: 8000 });
  const cards = [page.locator('#invitation'), page.locator('#rsvp')];
  for (const card of cards) {
    await page.locator('.scene-progress [aria-controls="' + await card.getAttribute('id') + '"]').click();
    await expect(card).not.toHaveAttribute('inert');
    await expect(card.getByText('Ladies-only celebration.', { exact: true })).toBeVisible();
    await expect(card.getByText('Kindly note that this is an adults-only occasion.', { exact: true })).toBeVisible();
  }
  await toggle.click();
  await expect(root).toHaveAttribute('lang', 'ar');
  await expect(root).toHaveAttribute('dir', 'rtl');
  await expect(page).toHaveTitle(arabicTitle);
  for (const card of cards) {
    await page.locator('.scene-progress [aria-controls="' + await card.getAttribute('id') + '"]').click();
    await expect(card).not.toHaveAttribute('inert');
    await expect(card.getByText('الحفل خاص بالسيدات فقط', { exact: true })).toBeVisible();
    await expect(card.getByText('جنة الأطفال منازلهم', { exact: true })).toBeVisible();
  }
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
      await expect(page).toHaveTitle(/[\u0600-\u06ff]/);
      const open = page.getByRole('button', { name: wedding.cover.action });
      await expect(open).toBeInViewport();
      await expectNoOverflow(page);
      const instant = page.locator('.instant-open');
      await expect(instant).toBeInViewport();
      await expect(page.locator('.motion-opt-in')).toBeInViewport();
      if (mobile) await instant.tap();
      else await instant.click();
      await expect(page.locator('#hero-title')).toBeFocused({ timeout: 1000 });
      await expect(page.locator('.hero-blessing')).toContainText(wedding.blessing.arabic);
      await expect(page.locator('#rsvp button')).toBeDisabled();
      await expect(page.locator('#rsvp input:enabled')).toHaveCount(0);
      await expect(page.locator('#location a')).toHaveCount(0);
      await expect(page.locator('#gallery, #dress, #program')).toHaveCount(0);
      await page.locator('.scene-progress [aria-controls="closing"]').click();
      const closing = await page.locator('#closing .sheet').boundingBox();
      const nav = await page.locator('.scene-navigation').boundingBox();
      expect(closing.y + closing.height).toBeLessThan(nav.y);
      await page.locator('.scene-progress [aria-controls="invitation"]').click();
      await expectNoOverflow(page);
      await page.locator('.language-toggle').click();
      await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
      await expect(page).toHaveTitle(/Wedding Invitation/i);
      await expectNoOverflow(page);
      expect(problems).toEqual([]);
    });
  });
}
