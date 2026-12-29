import { expect } from '@playwright/test';

export async function setRegistration(page, allowRegistration) {
  const response = await page.request.put('/api/admin/settings/registration', {
    data: { allowRegistration },
  });
  expect(response.status()).toBe(200);
}
