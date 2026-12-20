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
    await expect(home).toContainText('P1 · Reading level unassessed');
    await expect(home).not.toContainText(/Reading fluently|Reading journey complete/);
  }
  await page.locator('#home-tab-learn').click();
  await expect(page.locator('#btn-grammar-mcq')).toBeEnabled();
});
