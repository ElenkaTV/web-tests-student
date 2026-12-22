import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.titleInput = page.locator('[data-marker="title-input"]');
    this.descriptionInput = page.locator('[data-marker="description-input"]');
    this.priceInput = page.locator('[data-marker="price-input"]');
    this.quantityInput = page.locator('[data-marker="quantity-input"]');
    this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
    this.photoInput = page.locator('[data-marker="photo-input"]');
    this.submitButton = page.locator('[data-marker="submit-button"]');

    this.errorTitle = page.locator('[data-marker="title-error"]');
    this.errorDescription = page.locator('[data-marker="description-error"]');
    this.errorPrice = page.locator('[data-marker="price-error"]');
    this.errorQuantity = page.locator('[data-marker="quantity-error"]');
    this.errorPhoto = page.locator('[data-marker="photo-error"]');
  }

  async open() {
    await this.page.goto('/advertisements/create');
  }

  async fillForm({ title, description, price, quantity }) {
    if (title !== undefined) await this.titleInput.fill(String(title));
    if (description !== undefined) await this.descriptionInput.fill(String(description));
    if (price !== undefined) await this.priceInput.fill(String(price));
    if (quantity !== undefined) await this.quantityInput.fill(String(quantity));
  }

  async enableQuantity() {
    await this.quantityToggle.click();
  }

  async uploadPhoto(path) {
    await this.photoInput.setInputFiles(path);

    const preview = this.page.locator('[data-marker="photo-gallery"] img').first();
    await preview.waitFor({ state: 'visible', timeout: 10000 });

    await this.page.waitForFunction(
      () => {
        const img = document.querySelector('[data-marker="photo-gallery"] img');
        return !!img && img.src && !img.src.startsWith('blob:');
      },
      null,
      { timeout: 10000 }
    );
  }

  // Просто клик — для негативных тестов (запрос не уходит, показываются ошибки)
  async submit() {
    await this.submitButton.click();
  }

  // Клик + ожидание успешного POST /advertisement — для позитивного теста
  // Возвращает ID созданного объявления
  async submitAndWaitForCreation() {
    const responsePromise = this.page.waitForResponse(
      (r) =>
        r.url().includes('/api/v1/advertisement') &&
        r.request().method() === 'POST',
      { timeout: 15000 }
    );
    await this.submitButton.click();
    const response = await responsePromise;
    if (!response.ok()) {
      throw new Error(`Create advertisement failed: ${response.status()} ${await response.text()}`);
    }
    const body = await response.json();
    return body.id;
  }
}