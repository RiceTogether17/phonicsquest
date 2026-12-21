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
  await demo.locator('summary').click();
  await expect(demo.locator('mark')).toBeVisible();
  await demo.locator('summary').click();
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
