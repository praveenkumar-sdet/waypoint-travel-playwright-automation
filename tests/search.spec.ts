import { test, expect } from '@playwright/test';
import { TravelPage } from '../pages/travel.page';
import { travel } from '../fixtures/travel';

test('finds flights by route and date and shows sold-out state', async ({ page }) => {
  const app = new TravelPage(page); await app.open();
  const f = travel.outbound; await app.search(f.from, f.to, f.date, f.passengers);
  await expect(app.results()).toHaveCount(3);
  await expect(app.flight('wp103').getByRole('button')).toBeDisabled();
  await expect(app.flight('wp101')).toContainText('$120.00');
  await app.search(f.from, f.to, '2027-01-16', 1);
  await expect(app.results()).toHaveCount(1);
  await expect(app.flight('wp104')).toBeVisible();
});

test('filters for passenger capacity and sorts lowest fare first', async ({ page }) => {
  const app = new TravelPage(page); await app.open();
  await app.search('Hyderabad', 'Goa', '2027-01-15', 2);
  await page.getByLabel('Available seats only').check();
  await expect(app.results()).toHaveCount(2);
  await page.getByLabel('Sort').selectOption('price');
  await expect(app.results().first()).toHaveAttribute('data-testid', 'flight-wp102');
  await expect(app.flight('wp102')).toContainText('$180.00');
});

test('handles no flights and rejects an invalid same-city route', async ({ page }) => {
  const app = new TravelPage(page); await app.open();
  await app.search('Hyderabad', 'Goa', '2027-01-20', 1);
  await expect(page.getByTestId('empty-results')).toBeVisible();
  await app.search('Hyderabad', 'Hyderabad', '2027-01-15', 1);
  await expect(page.getByRole('status')).toContainText('Choose different cities');
});
