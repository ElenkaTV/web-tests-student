import { BasePage } from './basePage.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async open() { await this.page.goto('/'); }

  async search(query) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }

  getCardByTitle(title) {
    return this.cards.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
  }

  getCardById(id) {
    return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${id}"]`) });
  }

  getHeartOnCard(title) {
    return this.getCardByTitle(title).locator('[data-marker="favorite-button"]');
  }

  async clickHeartOnCard(title) {
    await this.getHeartOnCard(title).click();
  }

  async openCard(title) {
    await this.getCardByTitle(title).locator('a').first().click();
  }
}