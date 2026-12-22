import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { baseURL } from '../configs/environment.js';

const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export async function apiCreateAdvertisement(request, token, { title, description, price, quantity }) {
  const res = await request.post(`${baseURL}/api/v1/advertisement`, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      title,
      description,
      price: String(price),
      quantity: String(quantity),
      photos: {
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: readFileSync(photoPath),
      },
    },
  });
  if (!res.ok()) {
    throw new Error(`Create advertisement failed: ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

export async function apiGetAdvertisement(request, token, id) {
  const res = await request.get(`${baseURL}/api/v1/advertisement?id=${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok()) return null;
  return res.json();
}

export async function apiDeleteAdvertisement(request, token, id) {
  const res = await request.delete(`${baseURL}/api/v1/advertisement?id=${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok() && res.status() !== 404) {
    throw new Error(`Delete advertisement failed: ${res.status()} ${await res.text()}`);
  }
}