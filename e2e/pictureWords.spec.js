/**
 * The pre-reading sound games open with an always-open Picture words stage.
 * Choosing it names the first few pictures together ("Name it first"),
 * then plays the game with those same pictures, in the same order.
 */
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

function seed(page) {
  return page.addInitScript(() => {
    const p = {
      id: 'p_pictures',
      name: 'Ana',
      avatar: '🐼',
      color: '#5a52e0',
      schoolLevel: 'preschool',
      primaryGrade: null,
      readingBand: 'pre-reader',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem('phonicsquest_profiles', JSON.stringify([p]));
    localStorage.setItem('phonicsquest_active_profile', p.id);
    localStorage.setItem('phonicsquest_legacy_migrated_to_profiles', '1');
    localStorage.setItem(
      `phonicsquest_profile_${p.id}`,
      JSON.stringify({
        placementComplete: true,
        placementProfile: { readingBand: p.readingBand, startWithPictureWords: true },
        onboardingComplete: true,
      }),
    );

    window.__spoken = [];
    const synth = {
      speaking: false,
      paused: false,
      pending: false,
      getVoices: () => [],
      addEventListener: () => {},
      removeEventListener: () => {},
      cancel: () => {},
      pause: () => {},
      resume: () => {},
      speak(utt) {
        window.__spoken.push(utt.text);
        setTimeout(() => utt.onend?.(), 50);
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  });
}

async function openPictureWords(page, mode = 'first') {
  await page.goto('./');
  await expect(page.locator('#screen-home')).toHaveClass(/active/);
  await page.waitForTimeout(700);
  const tour = page.locator('#modal-onboarding');
  if (await tour.isVisible().catch(() => false)) await page.locator('#ob-skip-btn').click();
  await page.locator('#home-tab-learn').click();
  await page.locator(`.mode-card[data-mode="${mode}"]`).click();
  const stage = page.locator('.bp-stage[data-group="picture-words"]');
  await expect(stage).toBeVisible();
  return stage;
}

test('First Sound offers Picture words first, marked as the place to start', async ({ page }) => {
  await seed(page);
  const stage = await openPictureWords(page);
  await expect(stage).toHaveClass(/bp-stage--recommended/);
  await expect(page.locator('.bp-stage').first()).toHaveAttribute('data-group', 'picture-words');
});

test('Name it first names each picture, then the game plays those pictures in order', async ({
  page,
}) => {
  await seed(page);
  const stage = await openPictureWords(page);
  await stage.click();

  const warmUp = page.locator('#name-it-first');
  await expect(warmUp).toBeVisible();
  await expect(warmUp.locator('.name-it-step')).toHaveText(/Picture 1 of \d/);
  const first = await warmUp.locator('.name-it-picture').getAttribute('aria-label');
  const total = Number((await warmUp.locator('.name-it-step').textContent()).match(/of (\d+)/)[1]);

  await expect
    .poll(() => page.evaluate(() => window.__spoken.join(' | ')))
    .toMatch(/(This is|These are) /);

  const results = await new AxeBuilder({ page }).include('#name-it-first').analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(blocking.map((v) => `${v.id}: ${v.help}`)).toEqual([]);

  for (let i = 0; i < total; i++) await page.keyboard.press('Space');
  await expect(warmUp).toHaveCount(0);

  await expect(page.locator('#screen-game')).toHaveClass(/active/);
  await expect(page.locator('#word-emoji [role="img"]')).toHaveAttribute(
    'aria-label',
    `Picture of ${first}`,
  );
  await expect(page.locator('#mode-area .choice-btn').first()).toBeVisible();
});

test('Skip goes straight to the game', async ({ page }) => {
  await seed(page);
  const stage = await openPictureWords(page, 'oddOneOut');
  await stage.click();
  await page.locator('.name-it-skip').click();
  await expect(page.locator('#name-it-first')).toHaveCount(0);
  await expect(page.locator('#mode-area .choice-btn').first()).toBeVisible();
});

test('First Sound starts with an easy held sound and hints after a wrong tap', async ({ page }) => {
  await seed(page);
  const stage = await openPictureWords(page);
  await stage.click();
  await page.locator('.name-it-skip').click();

  // The easy order starts with /m/: a moon, a man, a map, milk.
  const choices = page.locator('#mode-area .choice-btn');
  await expect(choices.first()).toBeVisible();
  await expect(page.locator('#mode-area .choice-btn[data-correct="true"]')).toHaveAttribute(
    'data-grapheme',
    'm',
  );
  // First trip round: every wrong choice is a quick sound, nothing like /m/.
  const wrong = await page
    .locator('#mode-area .choice-btn[data-correct="false"]')
    .evaluateAll((btns) => btns.map((b) => b.dataset.grapheme));
  expect(wrong).toHaveLength(3);
  for (const g of wrong) expect(['t', 'p', 'd', 'g', 'c']).toContain(g);

  // A wrong tap shows the mouth shape for the first sound and says the word.
  const before = await page.evaluate(() => window.__spoken.length);
  await page.locator('#mode-area .choice-btn[data-correct="false"]').first().click();
  await expect(page.locator('#reveal-mouth-cue, .mouth-cue').first()).toBeVisible();
  await expect
    .poll(() => page.evaluate((n) => window.__spoken.slice(n).join(' | '), before))
    .toMatch(/moon|man|map|milk/);
});
