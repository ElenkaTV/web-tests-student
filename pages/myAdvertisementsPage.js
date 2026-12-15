import { BasePage } from './basePage.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Мои объявления' });
    this.cards = page.locator('a[href^="/advertisements/"]');
  }

  async open() {
    await this.page.goto('/my/advertisements');
  }

  getCardByTitle(title) {
    return this.cards.filter({ hasText: title });
  }
}