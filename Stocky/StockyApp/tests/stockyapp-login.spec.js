import { test, expect } from '@playwright/test';

const TEST_EMAIL = process.env.E2E_EMAIL;
const TEST_PASSWORD = process.env.E2E_PASSWORD;

if (!TEST_EMAIL || !TEST_PASSWORD) {
  throw new Error('E2E_EMAIL and E2E_PASSWORD must be set (see .env.test.example)');
}

test('logs in with email/password and lands on the dashboard', async ({ page }) => {
  await page.goto('/');

  await page.fill('input[type="email"], input[name="email"]', TEST_EMAIL);
  await page.fill('input[type="password"], input[name="password"]', TEST_PASSWORD);
  await page.click('button:has-text("Log in")');

  await expect(page).toHaveURL('/');
  await expect(page.getByText('Calories remaining')).toBeVisible();
  await expect(page.getByText('Breakfast')).toBeVisible();
});
