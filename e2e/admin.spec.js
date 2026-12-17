import { test, expect, loginAs } from './fixtures.js';

test.beforeEach(async ({ page }) => {
    await loginAs(page, 'admin');
});

const sheet = (page) => page.locator('dialog[open]').last();

test('payments list paginates with "load more"', async ({ page, db }) => {
    await page.goto('/admin/payments');
    const rows = page.getByTestId('payments-list').locator('li');
    await expect(rows).toHaveCount(15);
    await expect(page.getByText('16 celkem')).toBeVisible();
    await page.getByRole('button', { name: 'Načíst další' }).click();
    await expect(rows).toHaveCount(16);
    await expect(page.getByRole('button', { name: 'Načíst další' })).toHaveCount(0);
});

test('payment detail: QR code and two-step mark as paid', async ({ page, db }) => {
    await page.goto('/admin/payments');
    await page.getByRole('button', { name: /Kulečník U Tří koní/ }).click();
    const s = sheet(page);
    await expect(s.getByText('1 z 3', { exact: true })).toBeVisible();

    await s.getByRole('button', { name: 'QR kód' }).first().click();
    const qr = sheet(page);
    await expect(qr.getByRole('heading', { name: 'QR platba' })).toBeVisible();
    await expect(qr.getByAltText('QR kód pro platbu')).toBeVisible();
    await expect(qr.getByText('2501234567/2010')).toBeVisible();
    await qr.getByRole('button', { name: 'Zavřít' }).click();
    await expect(page.locator('dialog[open]')).toHaveCount(1);

    await s.getByRole('button', { name: 'Zaplaceno' }).first().click();
    expect(db.calls.some((c) => c.path.endsWith('/pay'))).toBe(false);
    await s.getByRole('button', { name: 'Potvrdit platbu' }).click();
    await expect(page.getByText('Zaznamenáno jako zaplacené')).toBeVisible();
    await expect(s.getByText('2 z 3', { exact: true })).toBeVisible();
    // seznam se obnovil
    await expect(page.getByRole('button', { name: /Kulečník U Tří koní/ })).toContainText('2 z 3 zaplaceno');
});

test('create payment splits the total and allows a manual amount', async ({ page, db }) => {
    await page.goto('/admin/payments');
    await page.getByRole('button', { name: 'Nová' }).click();
    const s = sheet(page);
    await s.getByLabel('Název').fill('Bowling Strike');
    await s.getByLabel('Popis').fill('Sobota');
    await s.locator('#split-total').fill('900');
    await s.getByText('Jana Nováková').click();
    await s.getByText('Eva Černá').click();
    await expect(s.getByText('Dělí se mezi 3, každý 300')).toBeVisible();
    await expect(s.getByLabel('Částka pro Jana Nováková')).toHaveValue('300');

    await s.getByText('Platím taky').click();
    await expect(s.getByLabel('Částka pro Eva Černá')).toHaveValue('450');
    await s.getByLabel('Částka pro Eva Černá').fill('120,50');
    await expect(s.getByText(/Celkem od platičů/)).toBeVisible();

    await page.getByRole('button', { name: 'Vytvořit platbu' }).click();
    await expect(page.getByText('Platba vytvořena, e-mail dostane 2 platiči')).toBeVisible();
    const call = db.calls.find((c) => c.method === 'POST' && c.path === 'admin/payments');
    expect(call.body).toEqual({
        title: 'Bowling Strike',
        description: 'Sobota',
        payers: [
            { id: 1, amount: 450 },
            { id: 4, amount: 120.5 },
        ],
    });
    await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('amounts for a payer can be added up', async ({ page, db }) => {
    await page.goto('/admin/payments');
    await page.getByRole('button', { name: 'Nová' }).click();
    const s = sheet(page);
    await s.getByLabel('Název').fill('Večeře');
    await s.getByText('Eva Černá').click();
    const amount = s.getByLabel('Částka pro Eva Černá');
    await amount.click();
    await amount.pressSequentially('120');
    await s.getByRole('button', { name: 'Přičíst další částku' }).click();
    await expect(amount).toBeFocused();
    await amount.pressSequentially('45,50');
    await expect(amount).toHaveValue('120+45,50');
    await expect(s.getByText(/^= 165,50/)).toBeVisible();
    // rozšířené pole nesmí roztáhnout seznam mimo panel
    await page.setViewportSize({ width: 360, height: 740 });
    const total = await s.locator('#split-total').boundingBox();
    const list = await s.locator('fieldset').boundingBox();
    expect(list.width).toBeLessThanOrEqual(total.width + 1);

    await amount.blur();
    await expect(amount).toHaveValue('165,50');
    await page.getByRole('button', { name: 'Vytvořit platbu' }).click();
    await expect(page.getByText(/Platba vytvořena/)).toBeVisible();
    const call = db.calls.find((c) => c.method === 'POST' && c.path === 'admin/payments');
    expect(call.body.payers).toEqual([{ id: 4, amount: 165.5 }]);
});

test('create payment button stays disabled without payers', async ({ page, db }) => {
    await page.goto('/admin/payments');
    await page.getByRole('button', { name: 'Nová' }).click();
    await sheet(page).getByLabel('Název').fill('Něco');
    await expect(page.getByRole('button', { name: 'Vytvořit platbu' })).toBeDisabled();
});

test('delete payment asks for confirmation', async ({ page, db }) => {
    await page.goto('/admin/payments');
    await page.getByRole('button', { name: /Pizza na chatě/ }).click();
    await sheet(page).getByRole('button', { name: 'Smazat platbu' }).click();
    const confirm = sheet(page);
    await expect(confirm.getByText('vrátí jako kredit')).toBeVisible();
    await confirm.getByRole('button', { name: 'Smazat', exact: true }).click();
    await expect(page.getByText('Platba smazána')).toBeVisible();
    await expect(page.getByRole('button', { name: /Pizza na chatě/ })).toHaveCount(0);
});

test('payers: add, validation error, edit, credit withdraw, delete', async ({ page, db }) => {
    await page.goto('/admin/payers');
    await expect(page.getByTestId('payers-list').locator('li')).toHaveCount(4);

    await page.getByRole('button', { name: 'Nový' }).click();
    let s = sheet(page);
    await s.getByLabel('Jméno').fill('Karel');
    await s.getByLabel('Příjmení').fill('Novák');
    await s.getByLabel('E-mail').fill('jana@example.cz');
    await page.getByRole('button', { name: 'Přidat platiče' }).click();
    await expect(s.getByText('Tento e-mail už má jiný platič.')).toBeVisible();
    await s.getByLabel('E-mail').fill('karel@example.cz');
    await page.getByRole('button', { name: 'Přidat platiče' }).click();
    await expect(page.getByText('Platič přidán')).toBeVisible();
    await expect(page.getByTestId('payers-list').locator('li')).toHaveCount(5);

    await page.getByRole('button', { name: /Karel Novák/ }).click();
    s = sheet(page);
    await expect(s.getByText('karel@example.cz')).toBeVisible();
    await s.getByRole('button', { name: 'Upravit' }).click();
    const edit = sheet(page);
    await expect(edit.getByLabel('Jméno')).toHaveValue('Karel');
    await edit.getByLabel('Jméno').fill('Karl');
    await page.getByRole('button', { name: 'Uložit' }).click();
    await expect(page.getByText('Změny uloženy')).toBeVisible();
    await expect(s.getByRole('heading', { name: 'Karl Novák' })).toBeVisible();

    await s.getByRole('button', { name: 'Kredit', exact: true }).click();
    const credit = sheet(page);
    await credit.getByText('Odečíst', { exact: true }).click();
    await credit.getByLabel('Částka').fill('25');
    await credit.getByLabel('Popis').fill('Vrácení přeplatku');
    await page.getByRole('button', { name: 'Odečíst kredit' }).click();
    await expect(page.getByText(/Odečteno 25\sKč/)).toBeVisible();
    expect(db.calls.find((c) => c.path.endsWith('/credits') && c.method === 'POST').body).toEqual({
        description: 'Vrácení přeplatku',
        amount: -25,
    });
    await expect(s.getByTestId('credit-list')).toContainText('Vrácení přeplatku');

    await s.getByRole('button', { name: 'Smazat platiče' }).click();
    await sheet(page).getByRole('button', { name: 'Smazat', exact: true }).click();
    await expect(page.getByText('Platič smazán')).toBeVisible();
    await expect(page.getByTestId('payers-list').locator('li')).toHaveCount(4);
});

test('period payments: create with custom cron, add and remove payer, delete', async ({ page, db }) => {
    await page.goto('/admin/period-payments');
    await expect(page.getByTestId('period-list')).toContainText('Každou středu v 9:15');

    await page.getByRole('button', { name: 'Nová' }).click();
    let s = sheet(page);
    await s.getByLabel('Název').fill('Nájem zkušebny');
    await s.getByLabel('Opakování').selectOption('custom');
    await s.getByLabel('Cron výraz').fill('0 8 * *');
    await expect(s.getByText('Cron má pět částí')).toBeVisible();
    await s.getByLabel('Cron výraz').fill('0 8 * * 5');
    await expect(s.getByText('Každý pátek v 8:00')).toBeVisible();
    await s.getByText('Tomáš Dvořák').click();
    await s.getByLabel('Částka pro Tomáš Dvořák').fill('500');
    await page.getByRole('button', { name: 'Vytvořit', exact: true }).click();
    await expect(page.getByText('Pravidelná platba vytvořena')).toBeVisible();
    expect(db.calls.find((c) => c.method === 'POST' && c.path === 'admin/period-payments').body).toEqual({
        title: 'Nájem zkušebny',
        description: null,
        cronExpression: '0 8 * * 5',
        periodPayers: [{ payerId: 3, amount: 500 }],
    });

    await page.getByRole('button', { name: /Netflix/ }).click();
    s = sheet(page);
    await expect(s.getByText('Každý měsíc 1. v 10:00')).toBeVisible();
    await s.getByRole('button', { name: 'Přidat platiče' }).click();
    const add = sheet(page);
    await add.getByLabel('Platič').selectOption({ label: 'Eva Černá' });
    await expect(add.getByLabel('Platič').locator('option', { hasText: 'Jana Nováková' })).toHaveCount(0);
    await add.getByLabel('Částka').fill('80');
    await add.getByRole('button', { name: 'Přidat', exact: true }).click();
    await expect(s.getByText('Eva Černá')).toBeVisible();
    await expect(s.getByText(/240\sKč celkem/)).toBeVisible();

    await s.getByRole('button', { name: 'Odebrat Jana Nováková' }).click();
    await s.getByRole('button', { name: 'Odebrat', exact: true }).click();
    await expect(s.getByText('Jana Nováková')).toHaveCount(0);

    await s.getByRole('button', { name: 'Smazat pravidelnou platbu' }).click();
    await sheet(page).getByRole('button', { name: 'Smazat', exact: true }).click();
    await expect(page.getByRole('button', { name: /Netflix/ })).toHaveCount(0);
});

test('server outage shows retry state', async ({ page, db }) => {
    await page.route('http://api.test/admin/payers', (r) => r.abort());
    await page.goto('/admin/payers');
    await expect(page.getByRole('alert')).toContainText('Server neodpovídá');
    await page.unroute('http://api.test/admin/payers');
    await page.getByRole('button', { name: 'Zkusit znovu' }).click();
    await expect(page.getByTestId('payers-list').locator('li')).toHaveCount(4);
});
