import { test, expect } from '@playwright/test';

function seed(page) {
  return page.addInitScript(() => {
    localStorage.setItem('phonicsquest_teacher_unlock', '1');
    const p = {
      id: 'p_topics',
      name: 'Testy',
      avatar: '🦊',
      color: '#5a52e0',
      schoolLevel: 'primary',
      primaryGrade: 'P1',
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
        srsSchedule: { contextinference__yummy: { dueAt: '2020-01-01', repetitions: 0 } },
      }),
    );
  });
}

async function enter(page, mode, width) {
  await page.setViewportSize({ width, height: 800 });
  await seed(page);
  await page.goto('./');
  await page.locator('#home-tab-learn').click();
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  await page.locator('#btn-' + mode).click();
  const demo = page.locator('.screen.active .coach-demo');
  await demo.locator(':scope > summary').click();
  await expect(demo.locator('mark')).toBeVisible();
  await demo.locator('.demo-try label').first().click();
  await expect(demo.locator('.demo-try [role="status"]:visible')).toHaveCount(1);
  await demo.locator(':scope > summary').click();
}
for (const mode of ['grammar-mcq', 'vocab-mcq']) {
  test(mode + ' guided support stays open and highlights the thinking prompt', async ({ page }) => {
    await enter(page, mode, 320);
    const prefix = mode[0] + 'mcq';
    await page.locator('.mcq-chooser__summary').click();
    await page.locator('[data-' + prefix + '-difficulty=guided]').click();
    await expect(page.locator('.mcq-chooser')).toHaveAttribute('open', '');
    await page.locator('.mcq-quickstart__go').click();
    await page.locator('#mcq-rule-start,.pt-choice-btn').first().waitFor();
    if (await page.locator('#mcq-rule-start').isVisible())
      await page.locator('#mcq-rule-start').click();
    await expect(page.locator('.coach-tip')).toBeVisible();
    await expect(page.locator('.coach-answer')).toHaveCount(0);
    await page.locator('.pt-choice-btn').first().click();
    if (!(await page.locator('.pt-choice--correct').count()))
      await page.locator('.pt-choice-btn:enabled').first().click();
    await expect(page.locator('.pt-choice--correct')).toHaveCount(1);
    await expect(page.locator('.screen.active .vmcq-next-btn')).toBeVisible();
  });
}
for (const vault of [true, false]) {
  const mode = vault ? 'word-vault' : 'cloze-castle';
  const id = vault ? 'wv' : 'cloze';
  test(mode + ' lets pupils fill and undo the second gap first in exam mode', async ({ page }) => {
    await enter(page, mode, vault ? 390 : 1024);
    await page
      .locator(vault ? '.wv-cat-btn[data-cat=contextInference]' : '.cloze-level-btn[data-level=P1]')
      .click();
    await page.locator('#' + id + '-mode-exam').click();
    await page
      .locator(vault ? '.wv-level-btn[data-level=p1]' : '.cloze-cat-btn[data-cat=articles]')
      .click();
    await page.locator('#' + id + '-read-first').click();
    const second = page.locator('[data-blank="1"]');
    await second.click();
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.passage-guide details,#clue-hint-btn,#wv-hint')).toHaveCount(0);
    const word = page.locator('.' + id + '-word-chip:enabled').first();
    const value = await word.innerText();
    await word.click();
    await expect(second).toHaveText(value);
    await expect(page.locator('[data-blank="0"]')).toHaveAttribute('aria-pressed', 'true');
    await second.click();
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.passage-guide')).toContainText('0 filled');
  });
}

test('a missed grammar skill opens three new guided questions', async ({ page }) => {
  await enter(page, 'grammar-mcq', 390);
  await page.locator('.mcq-chooser__summary').click();
  await page.locator('[data-scope-category=articles]').click();
  await page.locator('#mcq-rule-start').click();
  const seen = [];
  for (let i = 0; i < 10; i++) {
    seen.push(await page.locator('.coach-card .sfq-instruction').innerText());
    await page.locator('[data-choice]').first().click();
    if (!(await page.locator('.pt-choice--correct').count()))
      await page.locator('[data-choice]:enabled').first().click();
    await page.locator('#gmcq-next').click();
  }
  await expect(page.locator('.practice-report')).toContainText('First tries');
  if (!(await page.locator('.practice-focus').count())) return;
  await page.locator('.practice-focus').click();
  await page.locator('#mcq-rule-start').click();
  await expect(page.locator('.coach-tip')).toBeVisible();
  await expect(page.locator('.sfq-progress')).toHaveText('1/3');
  expect(seen).not.toContain(await page.locator('.coach-card .sfq-instruction').innerText());
});

test('Word Vault keeps the initial result after teach-back and lets the pupil write a new sentence', async ({
  page,
}) => {
  await enter(page, 'word-vault', 390);
  await page.locator('.word-shelf > summary').click();
  await page.locator('.shelf-list details').filter({ hasText: 'yummy' }).locator('summary').click();
  await page.locator('[data-vault-card]').first().click();
  await page.locator('#wv-rule-skip').click();
  await page.locator('#wv-read-first').click();
  await page.locator('#scan-task-skip,#clue-skip-btn').first().waitFor();
  if (await page.locator('#scan-task-skip').isVisible())
    await page.locator('#scan-task-skip').click();
  const pick = async (word) =>
    page.locator('#wv-bank').getByRole('button', { name: word, exact: true }).click();
  for (const word of ['sleepy', 'lunchbox', 'yummy']) {
    await page.locator('#clue-skip-btn').click();
    await expect(page.locator('.passage-evidence')).toBeVisible();
    await pick(word);
  }
  await page.locator('#wv-check').click();
  await expect(page.locator('.coach-retry-note')).toContainText('blank 1');
  await page.locator('#wv-check').click();
  await page.locator('#cloze-answer-review-next').click();
  await page.locator('#wv-tb-got-it').click();
  await expect(page.locator('[data-blank="0"]')).toHaveAttribute('aria-pressed', 'true');
  for (const word of ['hungry', 'lunchbox', 'yummy']) await pick(word);
  await page.locator('#wv-check').click();
  await page.locator('#cloze-answer-review-next').click();
  await page.locator('#wv-explanation-next').click();
  const done = page.locator('#wv-sentence-similar');
  await expect(done).toBeDisabled();
  await page.locator('#wv-sentence-input').fill('My birthday cake was yummy.');
  await expect(done).toBeEnabled();
  await done.click();
  await expect(page.locator('.wv-complete-score').first()).toContainText('2 / 3');
});

for (const mode of ['grammar-mcq', 'vocab-mcq']) {
  test(mode + ' keeps Challenge independent when switching grades', async ({ page }) => {
    await enter(page, mode, 390);
    await page.locator('.mcq-chooser__summary').click();
    const challenge = page.locator('[data-' + mode[0] + 'mcq-difficulty=challenge]');
    await expect(challenge).toHaveText('Challenge');
    await challenge.click();
    await page.locator('[data-pick-level=P6]').click();
    await expect(challenge).toHaveText('PSLE Challenge');
    await page.locator('[data-pick-level=P1]').click();
    await expect(challenge).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.mcq-quickstart__go').click();
    await page.locator('#mcq-rule-start,.pt-choice-btn').first().waitFor();
    if (await page.locator('#mcq-rule-start').isVisible())
      await page.locator('#mcq-rule-start').click();
    await expect(page.locator('.pt-choice-btn').first()).toBeVisible();
    await expect(page.locator('.coach-tip')).toBeHidden();
    await expect(page.locator('.mcq-hint-btn')).toBeHidden();
  });
}
