import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

const deployed = Boolean(process.env.OWNER_PREVIEW);
const sound = '.sound-toggle';
const current = '.scene-progress [aria-current]';

async function visit(page, overrides = {}) {
  if (!deployed) {
    await page.route('/', async route => {
      const response = await route.fetch();
      const settings = JSON.stringify({ audio: { enabled: true, ...overrides } });
      const block = '<script type="application/json" id="owner-settings">' + settings + '</script>';
      const body = (await response.text()).replace('</head>', block + '</head>');
      await route.fulfill({ response, body });
    });
  }
  await page.goto('/');
  await expect(page.locator(sound)).toBeVisible();
}

test('the seal starts one live soundtrack that survives scene changes, language and replay', async ({ page }) => {
  await page.addInitScript(() => {
    let click;
    window.calls = [];
    window.phases = [];
    window.volumes = [];
    document.addEventListener('click', event => { click = event; }, true);
    document.addEventListener('playing', () => window.phases.push(document.querySelector('main').dataset.phase), true);
    document.addEventListener('volumechange', event => window.volumes.push(event.target.volume), true);
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      window.calls.push(Boolean(click?.eventPhase && click.target.closest('.envelope')));
      window.originalAudio ??= this;
      return play.call(this);
    };
  });
  await visit(page);
  const audio = page.locator('audio');
  const toggle = page.locator(sound);
  await expect(audio).toHaveCount(1);
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(audio).toHaveJSProperty('loop', true);
  await expect(audio).toHaveAttribute('src', '/audio/silk.mp3');
  await expect(toggle).toHaveAccessibleName('كتم الموسيقى');
  await page.locator('.envelope').click();
  await expect.poll(() => page.evaluate(() => window.phases[0])).toBe('opening');
  await expect(page.locator('main')).toHaveAttribute('data-phase', 'open', { timeout: 12000 });
  const start = await audio.evaluate(el => el.currentTime);
  expect(start).toBeGreaterThan(0);
  if (await audio.evaluate(el => el.volume !== 1)) {
    await expect.poll(() => audio.evaluate(el => el.volume)).toBeCloseTo(.3, 2);
    const levels = await page.evaluate(() => window.volumes);
    console.log('Volume changes', levels.length, 'first and last', levels[0], levels.at(-1));
    expect(levels.some(value => value > 0 && value < .29)).toBe(true);
    expect(levels.at(-1)).toBeCloseTo(.3, 2);
  }
  await toggle.press('Space');
  await expect(audio).toHaveJSProperty('muted', true);
  await expect(toggle).toHaveAccessibleName('إلغاء كتم الموسيقى');
  await page.locator('.scene-forward').click();
  await expect(page.locator(current)).toHaveAttribute('aria-controls', 'countdown');
  await page.locator('.language-toggle').click();
  await expect(toggle).toHaveAccessibleName('Unmute music');
  await expect(audio).toHaveJSProperty('muted', true);
  const during = await audio.evaluate(el => el.currentTime);
  expect(during).toBeGreaterThan(start);
  await toggle.press('Enter');
  await expect(audio).toHaveJSProperty('muted', false);
  await expect(toggle).toHaveAccessibleName('Mute music');
  await page.locator('.scene-progress [aria-controls="closing"]').click();
  await page.locator('#closing button').click();
  await page.locator('.instant-open').click();
  await expect(audio).toHaveCount(1);
  expect(await audio.evaluate(el => el === window.originalAudio && !el.paused && el.currentTime > 0)).toBe(true);
  expect(await audio.evaluate(el => el.currentTime)).toBeGreaterThan(during);
  expect(await page.evaluate(() => window.calls)).toEqual([true]);
});

test('guests can mute before opening and start the track later', async ({ page }) => {
  await visit(page);
  await page.locator(sound).click();
  await page.locator('.instant-open').click();
  const audio = page.locator('audio');
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(audio).toHaveJSProperty('muted', true);
  await page.locator(sound).click();
  await expect.poll(() => audio.evaluate(el => el.currentTime)).toBeGreaterThan(0);
});

test('audio, language and navigation controls stay separate at mobile and desktop widths', async ({ page }) => {
  await visit(page);
  await page.locator('.instant-open').click();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 375, 390, 430, 740, 768, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    for (const language of ['ar', 'en']) {
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      const clear = await page.evaluate(() => {
        const boxes = [...document.querySelectorAll('.sound-toggle,.language-toggle,.scene-navigation')]
          .map(el => el.getBoundingClientRect());
        return boxes.length === 3 && boxes.every((a, i) =>
          a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight &&
          boxes.slice(i + 1).every(b =>
            a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top));
      });
      expect(clear, language + ' controls at ' + width + 'px').toBe(true);
      await page.locator('.language-toggle').click();
    }
  }
});

test('rejected playback can be retried without blocking opening or navigation', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      HTMLMediaElement.prototype.play = play;
      return Promise.reject(new DOMException('Playback blocked', 'NotAllowedError'));
    };
  });
  await visit(page);
  await page.locator('.envelope').click();
  await expect(page.locator(sound)).toHaveAttribute('data-sound', 'retry');
  await expect(page.locator('main')).toHaveAttribute('data-phase', 'opening');
  await expect(page.locator('.scene-forward')).toBeVisible({ timeout: 12000 });
  await page.locator('.scene-forward').click();
  await expect(page.locator(current)).toHaveAttribute('aria-controls', 'countdown');
  await page.locator(sound).click();
  await expect.poll(() => page.locator('audio').evaluate(el => el.currentTime)).toBeGreaterThan(0);
  await expect(page.locator(sound)).toHaveAttribute('data-sound', 'on');
});

test('a missing audio file leaves the invitation usable', async ({ page }) => {
  test.skip(deployed, 'Requires a broken local audio fixture');
  await visit(page, { src: '/audio/missing.mp3' });
  await page.locator('.instant-open').click();
  await expect(page.locator(sound)).toHaveAttribute('data-sound', 'retry');
  await page.locator('.scene-forward').click();
  await expect(page.locator(current)).toHaveAttribute('aria-controls', 'countdown');
});

test('disabled audio creates no player, controls or audio requests', async ({ page }) => {
  test.skip(deployed, 'The private review explicitly enables music');
  const requests = [];
  page.on('request', request => { if (request.url().includes('/audio/')) requests.push(request.url()); });
  await page.goto('/');
  await page.locator('.instant-open').click();
  await expect(page.locator('.scene-navigation')).toBeVisible();
  await expect(page.locator('audio,.sound-toggle')).toHaveCount(0);
  expect(requests).toEqual([]);
});
