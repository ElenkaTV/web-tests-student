import { test, expect } from '../../fixtures/advertisement.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test.describe('Работа с избранным', () => {
  test('Пустое избранное у гостя', async ({ page }) => {
    const fav = new FavoritesPage(page);
    await fav.open();
    await expect(fav.heading).toHaveText('Избранное');
    await expect(fav.emptyMessage).toBeVisible();
    await expect(fav.cards).toHaveCount(0);
  });

  test('Сердечко в каталоге добавляет в избранное', async ({ page, testAdvertisement }) => {
    const catalog = new CatalogPage(page);
    const fav = new FavoritesPage(page);

    await catalog.open();
    await catalog.search(testAdvertisement.title);
    await catalog.clickHeartOnCard(testAdvertisement.title);

    await expect(catalog.getHeartOnCard(testAdvertisement.title))
      .toHaveAttribute('data-favorited', 'true');

    await fav.open();
    await expect(fav.getCardByTitle(testAdvertisement.title)).toBeVisible();
    await expect(fav.getCardById(testAdvertisement.id)).toBeVisible(); // ← ID
  });

  test('Избранное сохраняется после перезагрузки', async ({ page, testAdvertisement }) => {
    const catalog = new CatalogPage(page);
    const fav = new FavoritesPage(page);

    await catalog.open();
    await catalog.search(testAdvertisement.title);
    await catalog.clickHeartOnCard(testAdvertisement.title);

    await fav.open();
    await page.reload();

    await expect(fav.getCardByTitle(testAdvertisement.title)).toBeVisible();
    await expect(fav.getHeartOnCard(testAdvertisement.title))
      .toHaveAttribute('data-favorited', 'true');
  });

  test('Сердечко в избранном удаляет карточку', async ({ page, testAdvertisement }) => {
    const catalog = new CatalogPage(page);
    const fav = new FavoritesPage(page);

    await catalog.open();
    await catalog.search(testAdvertisement.title);
    await catalog.clickHeartOnCard(testAdvertisement.title);

    await fav.open();
    await fav.clickHeartOnCard(testAdvertisement.title);

    await expect(fav.emptyMessage).toBeVisible();
    await expect(fav.cards).toHaveCount(0);

    await catalog.open();
    await catalog.search(testAdvertisement.title);
    await expect(catalog.getHeartOnCard(testAdvertisement.title))
      .toHaveAttribute('data-favorited', 'false');
  });

  test('Негативный: поиск по несуществующему слову', async ({ page, testAdvertisements }) => {
    const catalog = new CatalogPage(page);
    const fav = new FavoritesPage(page);

    for (const ad of testAdvertisements) {
      await catalog.open();
      await catalog.search(ad.title);
      await catalog.clickHeartOnCard(ad.title);
    }

    await fav.open();
    await fav.search('несуществующееслово');

    await expect(fav.emptyMessage).toBeVisible();
    await expect(fav.cards).toHaveCount(0);

    await fav.clearSearch();
    await expect(fav.cards).toHaveCount(2);

    for (const ad of testAdvertisements) {
      await expect(fav.getHeartOnCard(ad.title))
        .toHaveAttribute('data-favorited', 'true');
    }
  });
});