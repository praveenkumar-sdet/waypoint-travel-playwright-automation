import { test, expect } from '@playwright/test';
import { TravelPage } from '../pages/travel.page';
import { travel } from '../fixtures/travel';

test('reviews total, books two travelers and verifies confirmation', async ({ page }) => {
  const app = new TravelPage(page); await app.open();
  await app.search('Hyderabad', 'Goa', '2027-01-15', 2);
  await app.select('wp101');
  await expect(page.getByTestId('total')).toHaveText('$240.00');
  await app.book(travel.traveler.name, travel.traveler.email);
  await expect(page.getByTestId('booking-status')).toHaveText('Confirmed');
  await expect(page.getByTestId('booking')).toContainText('2 passenger(s)');
  await expect(page.getByTestId('booking')).toContainText('$240.00');
  await app.openBookings();
  await expect(page.getByTestId('booking')).toHaveCount(1);
});

test('required traveler fields block incomplete booking', async ({ page }) => {
  const app = new TravelPage(page); await app.open();
  await app.search('Hyderabad', 'Goa', '2027-01-15', 1);
  await app.select('wp102'); await page.getByRole('button', { name: 'Confirm booking' }).click();
  expect(await page.getByLabel('Traveler name').evaluate(el => (el as HTMLInputElement).validity.valueMissing)).toBe(true);
  await expect(page.getByRole('heading', { name: 'Review your trip' })).toBeVisible();
  await app.openBookings(); await expect(page.getByTestId('empty-bookings')).toBeVisible();
});

test('cancels a booking and restores available seats', async ({ page }) => {
  const app = new TravelPage(page); await app.open();
  await app.search('Hyderabad', 'Goa', '2027-01-15', 2); await app.select('wp102');
  await app.book(travel.traveler.name, travel.traveler.email);
  await page.getByRole('button', { name: 'Cancel booking' }).click();
  await expect(page.getByTestId('booking-status')).toHaveText('Cancelled');
  await expect(page.getByRole('button', { name: 'Cancel booking' })).toBeDisabled();
  await page.getByRole('button', { name: 'Search flights' }).click();
  await app.search('Hyderabad', 'Goa', '2027-01-15', 2);
  await expect(app.flight('wp102')).toContainText('2 seats');
  await expect(app.flight('wp102').getByRole('button')).toBeEnabled();
});
