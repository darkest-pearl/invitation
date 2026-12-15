import { expect, test } from '@playwright/test';
import { createServer } from 'vite';
import { wedding } from '../../src/wedding.config.js';

// Only test browsers see these settings. Gallery fixtures use public stationery.
const art = '/assets/stationery/';
const gallery = [
  {
    src: art + 'envelope.webp',
    thumbnail: art + 'envelope-mobile.webp',
    thumbnailVariants: [{ src: art + 'envelope-mobile.webp', width: 888 }],
    variants: [
      { src: '/unreadable.avif', width: 640 },
      { src: '/unreadable.webp', width: 640 },
      { src: '//example.invalid/photo.webp', width: 1280 },
    ],
    alt: 'Envelope',
    caption: 'Black lace',
  },
  { src: art + 'seal.webp', alt: 'Seal' },
  { src: art + 'silk-square.webp', alt: 'Silk' },
  { src: art + 'silk-portrait.webp', alt: 'Ribbon' },
  { src: '/missing.webp', thumbnail: art + 'silk.webp', alt: 'Unavailable' },
  { src: 'https://example.invalid/photo.webp', alt: 'External' },
];

test.use({ hasTouch: true, viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' });

let server;
test.beforeAll(async ({ browserName }) => {
  server = await createServer({
    cacheDir: 'node_modules/.vite/preview-' + browserName,
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  });
  await server.listen();
});
test.afterAll(async () => { await server?.close(); });

async function configure(page, overrides) {
  await page.route('**/src/wedding.config.js*', route => route.fulfill({
    contentType: 'application/javascript',
    body: 'export const wedding = ' + JSON.stringify({ ...wedding, ...overrides }),
  }));
}

test('approved settings populate the invitation, timeline, palette and directions', async ({ page }) => {
  const mapsUrl = 'https://www.google.com/maps/dir/?api=1&destination=Example';
  await configure(page, {
    direction: 'rtl',
    blessing: null,
    eventStart: new Date(Date.now() + 86400000 * 2).toISOString(),
    timezone: 'UTC',
    venue: { name: 'Location fixture', address: 'Address fixture', mapsUrl, mapsApproved: true },
    program: [{ time: 'Test time', title: 'Test item', description: 'Test note' }],
    dressCode: 'Palette fixture',
    dressPalette: [{ name: 'Test swatch', hex: '#641f31' }],
    rsvp: { ...wedding.rsvp, enabled: true },
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator('.seal').tap();
  await expect(page.locator('#invitation time')).toBeVisible();
  await expect(page.locator('.hero-blessing')).toHaveCount(0);
  await expect(page.locator('#countdown [role="timer"] strong')).toHaveCount(4);
  await expect(page.locator('#countdown strong').last()).toHaveText(/^\d\d$/);
  await expect(page.locator('#location a')).toHaveAttribute('href', mapsUrl);
  await expect(page.locator('#program li')).toContainText('Test note');
  await expect(page.locator('#dress li')).toHaveText('Test swatch');
  await expect(page.locator('#rsvp button')).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('past event celebrates and optional dress code disappears from navigation', async ({ page }) => {
  await configure(page, { eventStart: new Date(0).toISOString(), timezone: 'UTC', dressCode: null });
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator('.seal').tap();
  await expect(page.locator('#countdown')).toContainText(wedding.details.started);
  await expect(page.locator('#dress, nav [aria-controls="dress"]')).toHaveCount(0);
  await expect(page.locator('.scene-progress button')).toHaveCount(7);
});

async function swipe(figure, dx, dy) {
  const start = { identifier: 0, clientX: 160, clientY: 280 };
  const end = { identifier: 0, clientX: 160 + dx, clientY: 280 + dy };
  await figure.dispatchEvent('touchstart', { touches: [start], changedTouches: [start] });
  await figure.dispatchEvent('touchend', { touches: [], changedTouches: [end] });
}

test('local gallery loads on demand, falls back, navigates and returns focus', async ({ page }) => {
  const problems = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('request', request => {
    if (request.url().includes('example.invalid')) problems.push(request.url());
  });
  await configure(page, { gallery });
  await page.route(/\/(unreadable|missing)\.(avif|webp)$/, route => route.fulfill({
    contentType: 'image/webp',
    body: 'invalid image',
  }));
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByRole('button', { name: wedding.cover.action }).tap();
  const thumbs = page.getByRole('button', { name: /^Open photo/ });
  await expect(thumbs).toHaveCount(5);
  await expect(thumbs.first().locator('img')).toHaveAttribute('loading', 'lazy');
  await expect(thumbs.first().locator('source')).toHaveAttribute('srcset', /888w/);
  await expect(page.locator('dialog img')).toHaveCount(0);

  await thumbs.first().tap();
  const viewer = page.getByRole('dialog', { name: 'Photo gallery' });
  const figure = viewer.getByRole('figure');
  await expect(viewer).toBeVisible();
  await expect(figure).toContainText('Black lace');
  await expect(figure.locator('img')).toHaveAttribute('aria-busy', 'false');
  await expect(figure.locator('img')).toHaveAttribute('src', art + 'envelope.webp');
  await expect(figure.locator('source')).toHaveCount(0);
  await page.keyboard.press('ArrowLeft');
  await expect(figure).toHaveText('Image unavailable');
  await viewer.getByRole('button', { name: 'Next' }).tap();
  await swipe(figure, -100, 5);
  await expect(figure.getByRole('img', { name: 'Seal' })).toBeVisible();
  await swipe(figure, -60, 130);
  await expect(viewer).toContainText('2 / 5');
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  await page.keyboard.press('ArrowRight');
  await expect(viewer).toContainText('1 / 5');
  await swipe(figure, 100, 5);
  await expect(viewer).toContainText('2 / 5');
  await viewer.getByRole('button', { name: 'Previous' }).tap();
  await expect(viewer).toContainText('1 / 5');
  await page.keyboard.press('Escape');
  await expect(thumbs.first()).toBeFocused();
  await thumbs.nth(2).press('Enter');
  await expect(viewer).toContainText('3 / 5');
  await viewer.getByRole('button', { name: 'Close gallery' }).tap();
  await expect(thumbs.nth(2)).toBeFocused();
  expect(problems).toEqual([]);
});
