import { expect, type Page } from '@playwright/test';

export class TravelPage {
  constructor(readonly page: Page) {}
  async open() {
    await this.page.goto('/');
    await expect(this.page.locator('#search-form')).toBeVisible();
  }
  async search(from: string, to: string, date: string, passengers: number) {
    await this.page.locator('#from').selectOption(from);
    await this.page.locator('#to').selectOption(to);
    await this.page.locator('#date').fill(date);
    await this.page.locator('#passengers').fill(String(passengers));
    await this.page.getByRole('button', { name: 'Find flights' }).click();
  }
  flight(id: string) { return this.page.getByTestId('flight-' + id); }
  results() { return this.page.locator('#results').getByRole('article'); }
  async select(id: string) { await this.flight(id).getByRole('button', { name: 'Select flight' }).click(); }
  async book(name: string, email: string) {
    await this.page.locator('#name').fill(name);
    await this.page.locator('#email').fill(email);
    await this.page.getByRole('button', { name: 'Confirm booking' }).click();
    await expect(this.page.getByRole('status')).toContainText('Booking confirmed');
    await expect(this.page.getByRole('heading', { name: 'My bookings' })).toBeVisible();
  }
  async openBookings() { await this.page.getByRole('button', { name: 'My bookings' }).click(); }
}
