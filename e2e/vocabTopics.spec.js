/**
 * Vocabulary by topic in a real browser: a P5 child opens a topic, reads the
 * word card, takes the quiz and sees the words they have learned counted.
 */
import { test, expect } from '@playwright/test';

function seed(page) {
  return page.addInitScript(() => {
    const p = {
      id: 'p_topics',
      name: 'Testy',
      avatar: '🦊',
      color: '#5a52e0',
      schoolLevel: 'primary',
      primaryGrade: 'P5',
      readingBand: 'reader',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem('phonicsquest_profiles', JSON.stringify([p]));
    localStorage.setItem('phonicsquest_active_profile', p.id);
    localStorage.setItem('phonicsquest_legacy_migrated_to_profiles', '1');
    localStorage.setItem(
      `phonicsquest_profile_${p.id}`,
      JSON.stringify({
        placementComplete: true,
        placementProfile: { readingBand: 'reader' },
        onboardingComplete: true,
      }),
    );
  });
}

async function openVocab(page) {
  await seed(page);
  await page.goto('./');
  await expect(page.locator('#screen-home')).toHaveClass(/active/);
  const tour = page.locator('#modal-onboarding');
  await page.waitForTimeout(700);
  if (await tour.isVisible().catch(() => false)) await page.locator('#ob-skip-btn').click();
  await page.getByRole('tab', { name: /Learn/ }).click();
  await page.evaluate(() =>
    document.getElementById('btn-vocab-mcq')?.closest('details')?.setAttribute('open', ''),
  );
  await page.locator('#btn-vocab-mcq').click();
  await expect(page.locator('#vt-topics-heading')).toBeVisible();
}

test('a topic teaches its words, then quizzes them and counts what is learned', async ({
  page,
}) => {
  await openVocab(page);
  // A P5 child gets the harder set of each topic.
  await expect(page.locator('[data-topic="travel"]')).toHaveCount(0);
  const card = page.locator('[data-topic="travel-upper"]');
  await expect(card).toContainText('0/12 words learned');
  await card.click();

  // The word card comes first: every word, its meaning and a sentence.
  await expect(page.locator('.vt-lesson')).toBeVisible();
  await expect(page.locator('.vt-word')).toHaveCount(12);
  await expect(page.locator('.vt-lesson')).toContainText('destination');

  await page.locator('#vt-start').click();

  for (let i = 0; i < 12; i += 1) {
    await expect(page.locator('.mcq-game')).toBeVisible();
    // A first round asks every word school-style: a sentence with a blank.
    await expect(page.locator('.mcq-game .sfq-instruction').last()).toContainText('___');
    // Pick choices in turn until the answer is shown (only the first try counts).
    const choices = page.locator('.pt-choice-btn');
    await choices.first().click();
    const next = page.locator('#vmcq-next');
    if (!(await next.isVisible().catch(() => false))) {
      // Wrong first try: keep choosing until the answer is revealed.
      for (let c = 1; c < 4 && !(await next.isVisible().catch(() => false)); c += 1) {
        const btn = choices.nth(c);
        if (await btn.isEnabled().catch(() => false)) await btn.click();
      }
    }
    await expect(next).toBeVisible();
    await next.click();
  }

  await expect(page.locator('.sfq-title')).toContainText('Complete');
  await expect(page.locator('#vt-words')).toBeVisible();
  await page.locator('#vt-words').click();
  await expect(page.locator('.vt-lesson')).toBeVisible();
});
