/**
 * Phone layout of the shared game screen.
 *
 * First, Last and Middle Sound clear the word and sound rows. Those empty
 * rows used to keep their height, leaving a blank strip under the picture
 * and pushing the mic button half off a phone screen.
 */
import { test, expect } from '@playwright/test';

/** Close the first-run tour if it opens over the home screen. */
async function skipTour(page) {
  const tour = page.locator('#modal-onboarding');
  await page.waitForTimeout(900);
  if (await tour.isVisible().catch(() => false)) {
    await page.locator('#ob-skip-btn').click();
    await expect(tour).toBeHidden();
  }
}

async function seed(page) {
  await page.addInitScript(() => {
    const p = {
      id: 'p_fit',
      name: 'Learner',
      avatar: '🦊',
      color: '#5a52e0',
      schoolLevel: 'preschool',
      primaryGrade: null,
      readingBand: 'emerging-decoder',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem('phonicsquest_profiles', JSON.stringify([p]));
    localStorage.setItem('phonicsquest_active_profile', p.id);
    localStorage.setItem('phonicsquest_legacy_migrated_to_profiles', '1');
    localStorage.setItem(
      'phonicsquest_profile_p_fit',
      JSON.stringify({
        placementComplete: true,
        placementProfile: { readingBand: p.readingBand },
        onboardingComplete: true,
      }),
    );
  });
}

for (const mode of ['first', 'last', 'middle']) {
  test(`phone: ${mode} sound fits the screen with no blank strip under the picture`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await seed(page);
    await page.goto('./');
    await expect(page.locator('#screen-home')).toHaveClass(/active/);
    await skipTour(page);
    await page.locator('#home-tab-learn').click();
    const card = page.locator(`[data-mode="${mode}"]`);
    await card.scrollIntoViewIfNeeded();
    await card.click();
    await page
      .locator('.bp-stage:not([disabled]):not([data-group="picture-words"])')
      .first()
      .click();
    await expect(page.locator('#screen-game')).toHaveClass(/active/);

    const lesson = page.locator('.mini-lesson-overlay');
    if (await lesson.isVisible())
      await lesson
        .locator('#mini-lesson-skip, #mini-lesson-skip2, #mini-lesson-done')
        .first()
        .click();
    await expect(page.locator('#mode-area button').first()).toBeVisible({ timeout: 15_000 });

    // The empty word row takes no room between the picture and the instruction.
    await expect(page.locator('#word-display')).toBeHidden();
    const picture = await page.locator('#word-image-wrap').boundingBox();
    const instruction = await page.locator('#mode-instruction').boundingBox();
    expect(instruction.y - (picture.y + picture.height)).toBeLessThanOrEqual(24);

    // The last control, the mic (or the action bar where speech is off),
    // is fully inside the game pane without scrolling. The pane sits under
    // the app header, so its bottom, not the window's, is the edge.
    const mic = page.locator('#btn-mic');
    const last = (await mic.isVisible()) ? mic : page.locator('#action-bar');
    const box = await last.boundingBox();
    const pane = await page.locator('#screen-game').boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(pane.y + pane.height);
  });
}
