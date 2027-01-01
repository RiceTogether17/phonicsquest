/**
 * Home tabs on a phone: a tab opens its panel at the top, with the panel's
 * start below the tab bar, and once the bar sticks nothing shows above it.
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
      id: 'p_tabs',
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
      'phonicsquest_profile_p_tabs',
      JSON.stringify({
        placementComplete: true,
        placementProfile: { readingBand: p.readingBand },
        onboardingComplete: true,
      }),
    );
  });
}

const homeScroll = (page) => page.locator('#screen-home').evaluate((el) => el.scrollTop);

test('phone: each tab opens at the top, and the stuck tab bar is flush with the top', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page);
  await page.goto('./');
  await expect(page.locator('#screen-home')).toHaveClass(/active/);
  await skipTour(page);

  for (const tab of ['learn', 'extra', 'grownups']) {
    // Leave the current panel scrolled well down, as a child would.
    await page.locator('#screen-home').evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });
    await page.locator(`#home-tab-${tab}`).click();
    await expect.poll(() => homeScroll(page)).toBe(0);

    const bar = await page.locator('.home-tabs').boundingBox();
    const panel = await page.locator(`#home-panel-${tab}`).boundingBox();
    expect(panel.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
  }

  // Scrolled down, the bar sticks at the very top of the home pane (which
  // sits under the app header) with no strip of the panel above it.
  await page.locator('#home-tab-learn').click();
  await page.locator('#screen-home').evaluate((el) => {
    el.scrollTop = 600;
  });
  const gapAboveBar = async () => {
    const pane = await page.locator('#screen-home').boundingBox();
    const bar = await page.locator('.home-tabs').boundingBox();
    return bar.y - pane.y;
  };
  await expect.poll(gapAboveBar).toBeLessThanOrEqual(1);
  // ...and not pushed above the pane's edge, where it would be cut off.
  expect(await gapAboveBar()).toBeGreaterThanOrEqual(-1);
});
