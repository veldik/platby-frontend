import { test, expect, loginAs } from './fixtures.js';

test.beforeEach(async ({ page }) => {
    await loginAs(page, 'user');
});

const sheet = (page) => page.locator('dialog[open]').last();

test('overview shows amounts to pay and credit', async ({ page, db }) => {
    await page.goto('/user');
    await expect(page.getByTestId('to-pay')).toHaveText(/338\sKč/);
    await expect(page.getByText('1 nezaplacená platba')).toBeVisible();
    await page.getByRole('link', { name: 'Zaplatit' }).click();
    await expect(page).toHaveURL('/user/payments');
});

test('payments are grouped, pay sheet shows QR and credit is insufficient', async ({ page, db }) => {
    await page.goto('/user/payments');
    await expect(page.getByTestId('unpaid-list').locator('li')).toHaveCount(1);
    await expect(page.getByTestId('paid-list')).toContainText('Pizza na chatě');

    await page.getByRole('button', { name: /Kulečník U Tří koní/ }).click();
    const s = sheet(page);
    await expect(s.getByTestId('pay-amount')).toHaveText(/338\sKč/);
    await expect(s.getByAltText('QR kód pro platbu')).toBeVisible();
    await expect(s.getByText('2501234567/2010')).toBeVisible();
    await expect(s.getByRole('button', { name: 'Zaplatit z kreditu' })).toBeDisabled();
    await expect(s.getByText(/Na zaplacení chybí 88\sKč/)).toBeVisible();
});

test('pays by credit when the balance is enough', async ({ page, db }) => {
    db.credits.push({ id: 99, payerId: 2, amount: 100, description: 'Vklad', createdAt: new Date().toISOString() });
    await page.goto('/user/payments');
    await page.getByRole('button', { name: /Kulečník U Tří koní/ }).click();
    await sheet(page).getByRole('button', { name: 'Zaplatit z kreditu' }).click();
    await expect(page.getByText('Zaplaceno z kreditu')).toBeVisible();
    await expect(page.getByTestId('unpaid-list')).toHaveCount(0);
    await expect(page.getByTestId('paid-list')).toContainText('Kulečník U Tří koní');
});

test('copy account number to clipboard', async ({ page, db, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions only in Chromium');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/user/payments');
    await page.getByRole('button', { name: /Kulečník U Tří koní/ }).click();
    await sheet(page).getByRole('button', { name: 'Zkopírovat číslo účtu' }).click();
    await expect(sheet(page).getByRole('button', { name: 'Zkopírováno' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('2501234567/2010');
});

test('credits: balance, history and top-up QR with amount', async ({ page, db }) => {
    await page.goto('/user/credits');
    await expect(page.getByTestId('balance')).toHaveText(/250\sKč/);
    await expect(page.getByTestId('credit-list').locator('li')).toHaveCount(2);

    await page.getByRole('button', { name: 'Dobít' }).click();
    const s = sheet(page);
    await expect(s.getByAltText('QR kód pro platbu')).toBeVisible();
    await expect(s.getByText('Specifický symbol')).toBeVisible();
    await s.getByLabel('Částka').fill('500');
    await expect
        .poll(() => db.calls.filter((c) => c.path === 'payer/add-credits').at(-1)?.query)
        .toEqual({ amount: '500' });
    await expect(s.getByText(/500\sKč/)).toBeVisible();
});
