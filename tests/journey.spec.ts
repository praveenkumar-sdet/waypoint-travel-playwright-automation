import { test, expect } from '@playwright/test';
import { TravelPage } from '../pages/travel.page';
import { travel } from '../fixtures/travel';

test('mobile viewport supports complete search and booking', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const app = new TravelPage(page); await app.open();
  await app.search('Hyderabad', 'Delhi', '2027-01-15', 1); await app.select('wp106');
  await app.book(travel.traveler.name, travel.traveler.email);
  await expect(page.getByTestId('booking')).toContainText('Hyderabad → Delhi');
});

test('isolates booking history between browser contexts', async ({ page, browser }) => {
  const app = new TravelPage(page); await app.open();
  await app.search('Hyderabad', 'Goa', '2027-01-15', 1); await app.select('wp102');
  await app.book(travel.traveler.name, travel.traveler.email);
  const isolated = await browser.newContext({ baseURL: 'http://127.0.0.1:4180' });
  try {
    const other = new TravelPage(await isolated.newPage()); await other.open(); await other.openBookings();
    await expect(other.page.getByTestId('empty-bookings')).toBeVisible();
  } finally { await isolated.close(); }
});
