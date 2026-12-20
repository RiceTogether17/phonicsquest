import { test, expect } from '@playwright/test';

async function addReader(page) {
  await page.goto('./');
  await page.locator('#btn-add-profile').click();
  await page.locator('#cp-name-input').fill('Lee');
}

test('placement controls fit inside the scrolling panel on small phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await addReader(page);
  await page.locator('#cp-confirm-btn').click();
  await expect(page.locator('#pt-intake-next')).toBeVisible();
  for (const width of [320, 360, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 800 });
    await expect
      .poll(() =>
        page.locator('#screen-placement').evaluate((el) => el.scrollWidth - el.clientWidth),
      )
      .toBeLessThanOrEqual(1);
  }
});

test('skipping the primary check retains access without awarding reading fluency', async ({
  page,
}) => {
  await addReader(page);
  await page.locator('.cp-level-btn[data-level=primary]').click();
  await page.locator('.cp-grade-btn[data-grade=P1]').click();
  await page.locator('#cp-confirm-btn').click();
  await page.locator('#screen-placement [data-action=skip]').click();
  await page.locator('#ob-skip-btn').click();
  for (let i = 0; i < 2; i++) {
    if (i) await page.reload();
    await expect(page.locator('#lesson-hero-cta')).toBeVisible();
    const home = page.locator('#guided-journey-section');
    await expect(home).toContainText('P1 · We haven’t checked your reading yet.');
    await expect(home).not.toContainText(/Reading fluently|Reading journey complete/);
  }
  await page.locator('#home-tab-learn').click();
  await expect(page.locator('#btn-grammar-mcq')).toBeEnabled();
});

test('a skipped Primary check can be completed later without claiming fluency', async ({
  page,
}) => {
  await addReader(page);
  await page.locator('.cp-level-btn[data-level=primary]').click();
  await page.locator('.cp-grade-btn[data-grade=P1]').click();
  await page.locator('#cp-confirm-btn').click();
  await page.locator('#screen-placement [data-action=skip]').click();
  await page.locator('#ob-skip-btn').click();
  await page.reload();
  await page.locator('#take-check').click();
  await page.locator('#screen-placement [data-action=start]').click();
  for (let i = 0; i < 6; i++) await page.locator('.pqc-choice:enabled').first().click();
  await page.locator('#screen-placement [data-action=continue]').click();
  await expect(page.locator('#lesson-hero-cta')).toBeVisible();
  await page.reload();
  await expect(page.locator('#guided-journey-section')).toContainText(
    'We haven’t checked your reading yet.',
  );
  await expect(page.locator('#take-check')).toHaveCount(0);
});

test('early readers can reopen the reading check and safely skip it again', async ({ page }) => {
  await addReader(page);
  await page.locator('#cp-confirm-btn').click();
  for (let i = 0; i < 2; i++) {
    await page.locator('#pt-skip').click();
    await page.locator('#pt-skip-confirm').click();
    if (!i) await page.locator('#ob-skip-btn').click();
    await page.locator('#take-check').click();
    await expect(page.locator('#pt-intake-next')).toBeVisible();
  }
});
