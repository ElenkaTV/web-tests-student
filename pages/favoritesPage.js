import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Избранное' });
    this.emptyMessage = page.getByText('В избранном пока пусто');
    this.cards = page.locator('[data-marker="advertisement-card"]');
    this.searchInput = page.locator('input[placeholder*="Поиск"]');
  }

  async open() { await this.page.goto('/favorites'); }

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

  async search(query) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }

  async clearSearch() {
    await this.searchInput.fill('');
    await this.searchInput.press('Enter');
  }
}