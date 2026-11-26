import { expect, test } from '@playwright/test';

test('the privacy page, in each language, and back to the ladder', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('link', { name: 'Privacy and about' }).click();
  await expect(page).toHaveURL(/\/en\/privacy\/$/);
  await expect(page.getByRole('heading', { name: 'Privacy' })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Kalam');
  await expect(page).toHaveTitle('Privacy and about: Merel');

  // The language switch stays on the privacy page.
  await page.getByRole('link', { name: 'FR' }).click();
  await expect(page).toHaveURL(/\/fr\/privacy\/$/);
  await expect(page.getByRole('heading', { name: 'Confidentialité' })).toBeVisible();

  await page.getByRole('link', { name: 'Retour à Merel' }).last().click();
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.locator('.stage')).toBeVisible();
});

test('the path follows the language, and the choice is kept', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('link', { name: 'FR' }).click();
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('.rung__label').nth(1)).toHaveText('ré');
  await page.goto('/');
  await expect(page).toHaveURL(/\/fr\/$/);
});
