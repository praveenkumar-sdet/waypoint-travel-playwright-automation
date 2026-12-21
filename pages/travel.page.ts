import { expect, type Page } from '@playwright/test';

export class TravelPage {
  constructor(readonly page: Page) {}
  async open() { await this.page.goto('/'); }
  async search(from: string, to: string, date: string, passengers: number) {
    await this.page.getByLabel('From', { exact: true }).selectOption(from);
    await this.page.getByLabel('To', { exact: true }).selectOption(to);
    await this.page.getByLabel('Travel date').fill(date);
    await this.page.getByLabel('Passengers').fill(String(passengers));
    await this.page.getByRole('button', { name: 'Find flights' }).click();
  }
  flight(id: string) { return this.page.getByTestId('flight-' + id); }
  results() { return this.page.getByRole('region', { name: 'Flight results' }).getByRole('article'); }
  async select(id: string) { await this.flight(id).getByRole('button', { name: 'Select flight' }).click(); }
  async book(name: string, email: string) {
    await this.page.getByLabel('Traveler name').fill(name);
    await this.page.getByLabel('Email', { exact: true }).fill(email);
    await this.page.getByRole('button', { name: 'Confirm booking' }).click();
    await expect(this.page.getByRole('status')).toContainText('Booking confirmed');
  }
  async openBookings() { await this.page.getByRole('button', { name: 'My bookings' }).click(); }
}
