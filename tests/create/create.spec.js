import { fileURLToPath } from 'node:url';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { MyAdvertisementsPage } from '../../pages/myAdvertisementsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdvertisementCardPage } from '../../pages/advertisementCardPage.js';
import { loadCredentials } from '../../configs/environment.js';
import { login } from '../../helpers/auth.js';
import { apiGetAdvertisement, apiDeleteAdvertisement } from '../../helpers/advertisements.js';

const photoPath = fileURLToPath(new URL('../../assets/test-photo.png', import.meta.url));

test.describe('Создание объявления', () => {
  test('Позитивный: публикация и проверка во всех разделах', async ({ authedPage, request }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    const myAds = new MyAdvertisementsPage(authedPage);
    const catalog = new CatalogPage(authedPage);
    const card = new AdvertisementCardPage(authedPage);

    const title = `Уникальное объявление ${Date.now()}`;
    const description = 'Описание тестового объявления';
    const price = 1500;
    const quantity = 3;

    let createdId;
    try {
      await createPage.open();
      await createPage.fillForm({ title, description, price });
      await createPage.enableQuantity();
      await createPage.fillForm({ quantity });
      await createPage.uploadPhoto(photoPath);
      createdId = await createPage.submitAndWaitForCreation(); // ← сохраняем ID

      // Assert 1: в профиле — точное совпадение названия
      await myAds.open();
      await expect(myAds.getCardByTitle(title)).toBeVisible();

      // Assert 2: в каталоге — точное совпадение + ID
      await catalog.open();
      await catalog.search(title);
      await expect(catalog.getCardByTitle(title)).toBeVisible();
      await expect(catalog.getCardById(createdId)).toBeVisible();

      // Assert 3: в карточке — точные проверки
      await catalog.openCard(title);
      await expect(card.title).toHaveText(title);
      await expect(card.description).toHaveText(description);
      await expect(card.price).toHaveText('1 500 ₽');
      await expect(card.quantity).toHaveText('В наличии 3 шт.');
      await expect(card.photo).toBeVisible();
    } finally {
      if (createdId) {
        const { user, token } = await login(request, loadCredentials());
        const existing = await apiGetAdvertisement(request, token, createdId);
        if (existing && existing.user_id === user.id) {
          await apiDeleteAdvertisement(request, token, createdId);
        }
      }
    }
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

    await expect(createPage.errorPrice).toHaveText('Цена не должна превышать 1 000 000 ₽');
    await expect(createPage.titleInput).toHaveValue('Тест');
    await expect(createPage.descriptionInput).toHaveValue('Описание');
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

    await expect(createPage.errorQuantity).toHaveText('Количество не должно превышать 100');
    await expect(createPage.titleInput).toHaveValue('Тест');
    await expect(createPage.descriptionInput).toHaveValue('Описание');
    await expect(createPage.priceInput).toHaveValue('1000');
    await expect(createPage.quantityInput).toHaveValue('101');
    expect(createRequestSent).toBe(false);
  });

  test('Негативный: гость перенаправляется на вход', async ({ page }) => {
    await page.goto('/advertisements/create');
    await expect(page).toHaveURL(/auth\/login/);
    await expect(page.getByText('Вход в аккаунт')).toBeVisible();
  });
});