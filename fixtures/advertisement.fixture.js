import { test as base } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { login } from '../helpers/auth.js';
import { apiCreateAdvertisement, apiDeleteAdvertisement, apiGetAdvertisement } from '../helpers/advertisements.js';

export const test = base.extend({
  apiSession: async ({ request }, use) => {
    const { user, token } = await login(request, loadCredentials());
    await use({ userId: user.id, token });
  },

  testAdvertisement: async ({ request, apiSession }, use) => {
    const title = `Тестовое объявление ${Date.now()}`;
    const ad = await apiCreateAdvertisement(request, apiSession.token, {
      title, description: 'Описание тестового объявления', price: 1000, quantity: 1,
    });
    await use({ id: ad.id, title, ...ad });

    const existing = await apiGetAdvertisement(request, apiSession.token, ad.id);
    if (existing && existing.user_id === apiSession.userId) {
      await apiDeleteAdvertisement(request, apiSession.token, ad.id);
    }
  },

  testAdvertisements: async ({ request, apiSession }, use) => {
    const title1 = `Тестовое объявление A ${Date.now()}`;
    const title2 = `Тестовое объявление B ${Date.now()}`;
    const created = [];
    try {
      const ad1 = await apiCreateAdvertisement(request, apiSession.token, {
        title: title1, description: 'Описание A', price: 1000, quantity: 1,
      });
      created.push(ad1);
      const ad2 = await apiCreateAdvertisement(request, apiSession.token, {
        title: title2, description: 'Описание B', price: 2000, quantity: 2,
      });
      created.push(ad2);
      await use([
        { id: ad1.id, title: title1, ...ad1 },
        { id: ad2.id, title: title2, ...ad2 },
      ]);
    } finally {
      for (const ad of created) {
        const existing = await apiGetAdvertisement(request, apiSession.token, ad.id);
        if (existing && existing.user_id === apiSession.userId) {
          await apiDeleteAdvertisement(request, apiSession.token, ad.id);
        }
      }
    }
  },
});

export { expect } from '@playwright/test';