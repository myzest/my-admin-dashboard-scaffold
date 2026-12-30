import { randomUUID } from 'node:crypto';
import { test, expect } from '../helpers/admin-session.js';
import { submitTwice } from '../helpers/submit.js';

test('creating a category updates a recently visited operation log', async ({ page }) => {
  const name = `log_${randomUUID().slice(0, 8)}`;
  const loaded = Promise.withResolvers();
  const release = Promise.withResolvers();
  // Keep the old read in flight instead of racing SWR's time-based deduplication.
  await page.route(
    '**/api/admin/operation-logs?*',
    async (route) => {
      const response = await route.fetch();
      loaded.resolve(response.status());
      await release.promise;
      await route.fulfill({ response });
    },
    { times: 1 },
  );
  let id;
  try {
    await page.goto('/admin/operation-logs');
    expect(await loaded.promise).toBe(200);
    await page.getByRole('menuitem', { name: '分类示例', exact: true }).click();
    await page.getByRole('button', { name: '新增分类' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('分类名称', { exact: true }).fill(name);
    const created = page.waitForResponse('**/api/admin/categories');
    await dialog.getByRole('button', { name: '创建分类' }).click();
    const response = await created;
    expect(response.status()).toBe(201);
    id = (await response.json()).data.id;
    await expect(dialog).toBeHidden();
    await page.getByRole('menuitem', { name: '操作日志', exact: true }).click();
    const entry = page.getByRole('row').filter({ hasText: name });
    await expect(entry).toContainText('创建分类');
    const lateRead = page.waitForResponse('**/api/admin/operation-logs?*');
    release.resolve();
    await (await lateRead).finished();
    await expect(entry).toContainText('创建分类');
  } finally {
    release.resolve();
    if (id) {
      const removed = await page.request.delete(`/api/admin/categories/${id}`, { data: {} });
      expect(removed.status()).toBe(200);
    }
  }
});

test('a pending category submission stays modal and releases Escape on error', async ({ page }) => {
  const gate = Promise.withResolvers();
  let attempts = 0;
  await page.route('**/api/admin/categories', async (route) => {
    attempts += 1;
    await gate.promise;
    await route.fulfill({
      status: 409,
      json: { status: false, data: {}, error: { code: 'DUPLICATE_RECORD', message: '分类已存在' } },
    });
  });
  await page.goto('/admin/categories');
  await page.getByRole('button', { name: '新增分类' }).click();
  const dialog = page.getByRole('dialog');
  const cancel = dialog.getByRole('button', { name: '取消', exact: true });
  await dialog.getByLabel('分类名称', { exact: true }).fill('重复提交');
  try {
    await submitTwice(dialog.locator('form'));
    await expect(cancel).toBeDisabled();
    await page.mouse.click(4, 4);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
  } finally {
    gate.resolve();
  }
  await expect(dialog.getByRole('alert')).toContainText('分类已存在');
  expect(attempts).toBe(1);
  await expect(cancel).toBeEnabled();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('a double submission credits once and immediately refreshes the balance log', async ({
  page,
}) => {
  const username = `balance_${randomUUID().slice(0, 8)}`;
  const created = await page.request.post('/api/admin/users', {
    data: { username, password: randomUUID() },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()).data;
  let attempts = 0;
  page.on('request', (request) => {
    if (request.url().endsWith(`/api/admin/users/${id}/balance`)) attempts += 1;
  });
  try {
    await page.goto(`/admin/balance-logs?userId=${id}`);
    await expect(page.getByText('暂无余额变动记录。')).toBeVisible();
    await page.getByRole('menuitem', { name: '用户管理', exact: true }).click();
    const row = page.getByRole('row').filter({ hasText: username });
    await row.getByRole('button', { name: '调整余额', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('金额', { exact: true }).fill('0.1250');
    await dialog.getByLabel('原因', { exact: true }).fill('防重复调账');
    await submitTwice(dialog.locator('form'));
    await expect(dialog).toBeHidden();
    await row.getByRole('button', { name: '更多', exact: true }).click();
    await page.getByRole('menuitem', { name: '日志', exact: true }).click();
    await expect(page).toHaveURL(`/admin/balance-logs?userId=${id}`);
    await expect(page.getByRole('row').filter({ hasText: '防重复调账' })).toHaveCount(1);
    expect(attempts).toBe(1);
    const logs = await page.request.get(`/api/admin/balance-logs?userId=${id}`);
    const { items, pagination } = (await logs.json()).data;
    expect(pagination.total).toBe(1);
    expect(items[0].balanceAfter).toBe('0.1250');

    // The balance log joins the current username, even for an earlier adjustment.
    const renamed = `${username}_new`;
    await page.getByRole('menuitem', { name: '用户管理', exact: true }).click();
    await row.getByRole('button', { name: '编辑', exact: true }).click();
    await dialog.getByLabel('用户名', { exact: true }).fill(renamed);
    await dialog.getByRole('button', { name: '保存修改', exact: true }).click();
    await expect(dialog).toBeHidden();
    await row.getByRole('button', { name: '更多', exact: true }).click();
    await page.getByRole('menuitem', { name: '日志', exact: true }).click();
    await expect(page.getByRole('row').filter({ hasText: '防重复调账' })).toContainText(renamed);
  } finally {
    expect((await page.request.delete(`/api/admin/users/${id}`, { data: {} })).status()).toBe(200);
  }
});
