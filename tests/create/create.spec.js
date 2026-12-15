import { fileURLToPath } from 'node:url';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdvertisementCardPage } from '../../pages/advertisementCardPage.js';

const photoPath = fileURLToPath(new URL('../../assets/test-photo.png', import.meta.url));

test.describe('Создание объявления', () => {
  test('Позитивный: публикация и проверка во всех разделах', async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    const myAds = new MyAdvertisementsPage(authedPage);
    const catalog = new CatalogPage(authedPage);
    const card = new AdvertisementCardPage(authedPage);

    const title = `Уникальное объявление ${Date.now()}`;
    const description = 'Описание тестового объявления';
    const price = 1500;
    const quantity = 3;

    // Act: публикация
    await createPage.open();
    await createPage.fillForm({ title, description, price });
    await createPage.enableQuantity();
    await createPage.fillForm({ quantity });
    await createPage.uploadPhoto(photoPath);
    await createPage.submitAndWaitForCreation();

    // Assert 1: в профиле
    await myAds.open();
    await expect(myAds.getCardByTitle(title)).toBeVisible();

    // Assert 2: в каталоге через поиск
    await catalog.open();
    await catalog.search(title);
    await expect(catalog.getCardByTitle(title)).toBeVisible();

    // Assert 3: в карточке
    await catalog.openCard(title);
    await expect(card.title).toHaveText(title);
    await expect(card.description).toContainText(description);
    await expect(card.price).toContainText('1 500');
    await expect(card.quantity).toContainText(String(quantity));
    await expect(card.photo).toBeVisible();
  });

  test('Негативный: пустая форма', async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    await createPage.open();
    await createPage.submit();

    await expect(createPage.errorTitle).toHaveText('Введите название объявления');
    await expect(createPage.errorDescription).toHaveText('Добавьте описание');
    await expect(createPage.errorPhoto).toHaveText('Загрузите хотя бы одну фотографию');
    await expect(authedPage).toHaveURL(/advertisements\/create/);
  });

  test('Негативный: цена больше 1 000 000', async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    await createPage.open();
    await createPage.fillForm({ title: 'Тест', description: 'Описание', price: 1000001 });
    await createPage.uploadPhoto(photoPath);

    let createRequestSent = false;
    authedPage.on('request', (req) => {
      if (req.method() === 'POST' && req.url().includes('/advertisement')) createRequestSent = true;
    });

    await createPage.submit();

    await expect(createPage.errorPrice).toContainText('не должна превышать');
    await expect(createPage.priceInput).toHaveValue('1000001');
    expect(createRequestSent).toBe(false);
  });

  test('Негативный: количество больше 100', async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    await createPage.open();
    await createPage.enableQuantity();
    await createPage.fillForm({ title: 'Тест', description: 'Описание', price: 1000, quantity: 101 });
    await createPage.uploadPhoto(photoPath);

    let createRequestSent = false;
    authedPage.on('request', (req) => {
      if (req.method() === 'POST' && req.url().includes('/advertisement')) createRequestSent = true;
    });

    await createPage.submit();

    await expect(createPage.errorQuantity).toContainText('не должно превышать');
    await expect(createPage.quantityInput).toHaveValue('101');
    expect(createRequestSent).toBe(false);
  });

  test('Негативный: гость перенаправляется на вход', async ({ page }) => {
    await page.goto('/advertisements/create');
    await expect(page).toHaveURL(/auth\/login/);
    await expect(page.getByText('Вход в аккаунт')).toBeVisible();
  });
});