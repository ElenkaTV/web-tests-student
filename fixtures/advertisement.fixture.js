import { test as base } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';
import { apiCreateAdvertisement, apiDeleteAdvertisement } from '../helpers/advertisements.js';

export const test = base.extend({
  // Токен учебного пользователя для API-подготовки
  apiToken: async ({ request }, use) => {
    const { token } = await login(request, loadCredentials());
    await use(token);
  },

  // Одно объявление для тестов избранного
  testAdvertisement: async ({ request, apiToken }, use) => {
    const title = `Тестовое объявление ${Date.now()}`;
    const ad = await apiCreateAdvertisement(request, apiToken, {
      title,
      description: 'Описание тестового объявления',
      price: 1000,
      quantity: 1,
    });

    await use({ id: ad.id, title, ...ad });

    // Teardown — выполнится даже при падении теста
    await apiDeleteAdvertisement(request, apiToken, ad.id);
  },

  // Два объявления для негативного теста с поиском
  testAdvertisements: async ({ request, apiToken }, use) => {
    const title1 = `Тестовое объявление A ${Date.now()}`;
    const title2 = `Тестовое объявление B ${Date.now()}`;
    const ad1 = await apiCreateAdvertisement(request, apiToken, {
      title: title1, description: 'Описание A', price: 1000, quantity: 1,
    });
    const ad2 = await apiCreateAdvertisement(request, apiToken, {
      title: title2, description: 'Описание B', price: 2000, quantity: 2,
    });

    await use([
      { id: ad1.id, title: title1, ...ad1 },
      { id: ad2.id, title: title2, ...ad2 },
    ]);

    await apiDeleteAdvertisement(request, apiToken, ad1.id);
    await apiDeleteAdvertisement(request, apiToken, ad2.id);
  },
});

export { expect } from '@playwright/test';