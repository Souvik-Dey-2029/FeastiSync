import { test, expect } from '@playwright/test';

test.describe('FestiSync End-to-End Journey', () => {
  test('landing page has FestiSync title and interactive envelope reveal', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('FestiSync');

    const envelopeBtn = page.getByRole('button', { name: /Tap to Open Sample Invitation/i });
    await envelopeBtn.click();
    await expect(page.getByText('EXTRACTED CANDIDATE PREVIEW')).toBeVisible();
  });

  test('full invitation-to-attendance workflow', async ({ page }) => {
    const uniqueEmail = `e2e-${Date.now()}-${Math.floor(Math.random() * 1000)}@festisync.test`;

    // 1. Register
    await page.goto('/register');
    await page.getByLabel('Full Name').fill('E2E Tester');
    await page.getByLabel('Email').fill(uniqueEmail);
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Create account' }).click();

    // 2. Onboarding
    await page.waitForURL('**/onboarding');
    await page.getByRole('button', { name: 'Complete Setup' }).click();
    await page.waitForURL('**/dashboard');

    // 3. Invitation text extraction -> review -> confirm
    await page.goto('/events/new');
    await page.getByLabel('Invitation Text').fill(
      'Winter Sangeet Celebration\nDate: 2026-12-24\nVenue: 500 Market St, San Francisco, CA'
    );
    await page.getByRole('button', { name: 'Extract Event Drafts' }).click();
    await expect(page.getByText('Review Extracted Ceremonies')).toBeVisible();
    await page.getByRole('button', { name: 'Confirm & Save Events' }).click();
    await page.waitForURL('**/events');
    await expect(page.getByText('Winter Sangeet Celebration')).toBeVisible();

    // 4. Event detail -> task + reminder
    await page.getByText('Winter Sangeet Celebration').click();
    await page.waitForURL('**/events/*');
    await page.getByPlaceholder('Add preparation task...').fill('Buy winter shawl');
    await page.locator('form').filter({ hasText: '' }).first().getByRole('button').click();
    await expect(page.getByText('Buy winter shawl')).toBeVisible();

    // 5. Gift Assistant
    await page.getByRole('link', { name: 'Gift Assistant' }).click();
    await page.waitForURL('**/assistant/*');
    await page.getByPlaceholder(/Ask for gift ideas/i).fill('Close friend, budget $80');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByRole('button', { name: 'Select Gift' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Select Gift' }).first().click();
    await expect(page.getByText(/Saved "/i)).toBeVisible();

    // 6. Attendance Planner
    await page.goto('/planner');
    await page.getByRole('button', { name: /Optimize/i }).click();
    await expect(page.getByText(/Optimized Schedule/i)).toBeVisible();
    await page.getByRole('button', { name: 'Confirm Plan' }).click();
    await expect(page.getByText('Plan Confirmed')).toBeVisible();
  });
});
