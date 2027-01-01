import { test, expect } from '@playwright/test';

async function seed(page, primary = false) {
  await page.addInitScript((primary) => {
    const p = {
      id: 'p_art',
      name: 'Learner',
      avatar: '🦊',
      color: '#5a52e0',
      schoolLevel: primary ? 'primary' : 'preschool',
      primaryGrade: primary ? 'P6' : null,
      readingBand: primary ? 'reader' : 'emerging-decoder',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem('phonicsquest_teacher_unlock', '1');
    localStorage.setItem('phonicsquest_profiles', JSON.stringify([p]));
    localStorage.setItem('phonicsquest_active_profile', p.id);
    localStorage.setItem('phonicsquest_legacy_migrated_to_profiles', '1');
    localStorage.setItem(
      'phonicsquest_profile_p_art',
      JSON.stringify({
        placementComplete: true,
        placementProfile: { readingBand: p.readingBand },
        onboardingComplete: true,
      }),
    );
  }, primary);
}

async function loaded(img, key) {
  await expect(img).toHaveAttribute('src', new RegExp('/' + key + '\\.webp$'));
  await img.scrollIntoViewIfNeeded();
  await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
}

test('narrow phone: personalised activity artwork survives the stage picker and sight-word submodes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page);
  await page.goto('./');
  await loaded(page.locator('#home-tab-today img.giri-activity-art'), 'today');
  await loaded(page.locator('.lesson-guide img.giri-activity-art'), 'lesson-today');
  await page.locator('#home-tab-learn').click();
  for (const [mode, key] of [
    ['first', 'first'],
    ['last', 'last'],
    ['oralSegment', 'tap-sounds'],
    ['segment', 'segment'],
  ]) {
    await loaded(page.locator(`[data-mode="${mode}"] img.giri-activity-art`), key);
  }
  await page.locator('[data-mode="first"]').click();
  await loaded(page.locator('#modal-blend-picker .modal-title img'), 'first');
  await page.locator('.bp-stage:not([disabled]):not([data-group="picture-words"])').first().click();
  await expect(page.locator('#screen-game')).toHaveClass(/active/);
  await loaded(page.locator('#screen-game .giri-game-badge img'), 'first');
  // The dedicated title and the existing menu button must not collide.
  const menu = await page.locator('#btn-back').boundingBox();
  const art = await page.locator('#screen-game .giri-game-badge img').boundingBox();
  expect(menu.x + menu.width).toBeLessThanOrEqual(art.x);

  const lesson = page.locator('.mini-lesson-overlay');
  if (await lesson.isVisible())
    await lesson
      .locator('#mini-lesson-skip, #mini-lesson-skip2, #mini-lesson-done')
      .first()
      .click();
  await page.locator('#btn-back').click();
  await page.locator('#home-tab-learn').click();
  await page.locator('#btn-sight-words').click();
  await loaded(page.locator('#screen-sight-match .giri-screen-art'), 'sight-words');
  await page.locator('.sm-quest-action--learn[data-quest="e1"]').click();
  await loaded(page.locator('#screen-sight-match .giri-screen-art'), 'sight-learn');
  await page.locator('#sl-btn-play-match').click();
  await loaded(page.locator('#screen-sight-match .giri-screen-art'), 'sight-match');
  await page.locator('#btn-sm-back').click();
  await page.locator('#home-tab-learn').click();
  await page.locator('#btn-sight-words').click();
  await page.locator('.sm-quest-action--sentences[data-quest="e1"]').click();
  await loaded(page.locator('#screen-sight-match .giri-screen-art'), 'sight-sentences');
});

test('primary: artwork is precached, and a previously unseen quest opens with it offline', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, true);
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(
    async () => {
      const manifest = await (await fetch('./sw-manifest.json')).json();
      const art = manifest.precache.filter((url) => url.includes('/images/giri-activity-v1/'));
      return (
        art.length >= 80 && (await Promise.all(art.map((url) => caches.match(url)))).every(Boolean)
      );
    },
    null,
    { timeout: 60000 },
  );
  await context.setOffline(true);
  await page.locator('#home-tab-learn').click();
  await loaded(page.locator('#btn-word-vault img.giri-activity-art'), 'word-vault');
  await page.locator('#btn-word-vault').click();
  await loaded(page.locator('#screen-word-vault .giri-screen-art'), 'word-vault');
  await expect(page.locator('#screen-word-vault')).toHaveClass(/active/);
  await context.setOffline(false);
});
