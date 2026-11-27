// Screenshoty všech obrazovek pro vizuální kontrolu (SCREENS=1 npx playwright test screens).
import { test, loginAs } from './fixtures.js';

const out = process.env.SCREENS_DIR || 'test-results/screens';
test.skip(!process.env.SCREENS, 'jen na vyžádání');

for (const scheme of ['light', 'dark']) {
    test.describe(scheme, () => {
        test.use({ colorScheme: scheme });

        test('auth', async ({ page, db }, info) => {
            const p = `${out}/${info.project.name}-${scheme}`;
            await page.goto('/');
            await page.getByLabel('E-mail').fill('admin@example.cz');
            await page.screenshot({ path: `${p}-01-login.png` });
            await page.goto('/auth/forgot-password');
            await page.screenshot({ path: `${p}-02-forgot.png` });
        });

        test('admin', async ({ page, db }, info) => {
            const p = `${out}/${info.project.name}-${scheme}`;
            await loginAs(page, 'admin');
            await page.goto('/admin');
            await page.getByTestId('unpaid-total').waitFor();
            await page.screenshot({ path: `${p}-10-admin-home.png`, fullPage: true });
            await page.goto('/admin/payments');
            await page.getByTestId('payments-list').waitFor();
            await page.screenshot({ path: `${p}-11-payments.png` });
            await page.getByText('Kulečník U Tří koní').click();
            await page.getByText('Petr Svoboda').waitFor();
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${p}-12-payment-detail.png` });
            await page.getByRole('button', { name: 'QR kód' }).first().click();
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${p}-13-qr.png` });
            await page.keyboard.press('Escape');
            await page.keyboard.press('Escape');
            await page.waitForTimeout(400);
            await page.getByRole('button', { name: 'Nová' }).click();
            await page.getByLabel('Název').fill('Bowling');
            await page.locator('#split-total').fill('1200');
            await page.getByText('Jana Nováková').click();
            await page.getByText('Tomáš Dvořák').click();
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${p}-14-new-payment.png` });
            await page.goto('/admin/payers');
            await page.getByTestId('payers-list').waitFor();
            await page.screenshot({ path: `${p}-15-payers.png` });
            await page.getByText('Petr Svoboda').click();
            await page.getByTestId('credit-list').waitFor();
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${p}-16-payer-detail.png` });
            await page.getByRole('button', { name: 'Kredit', exact: true }).click();
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${p}-17-credit-form.png` });
            await page.goto('/admin/period-payments');
            await page.getByTestId('period-list').waitFor();
            await page.screenshot({ path: `${p}-18-period.png` });
            await page.getByText('Netflix {monthName}').click();
            await page.getByText('Jana Nováková').waitFor();
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${p}-19-period-detail.png` });
        });

        test('user', async ({ page, db }, info) => {
            const p = `${out}/${info.project.name}-${scheme}`;
            await loginAs(page, 'user');
            await page.goto('/user');
            await page.getByTestId('to-pay').waitFor();
            await page.screenshot({ path: `${p}-20-user-home.png` });
            await page.goto('/user/payments');
            await page.getByTestId('unpaid-list').waitFor();
            await page.screenshot({ path: `${p}-21-user-payments.png`, fullPage: true });
            await page.getByText('Kulečník U Tří koní').click();
            await page.getByAltText('QR kód pro platbu').waitFor();
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${p}-22-pay.png` });
            await page.goto('/user/credits');
            await page.getByTestId('balance').waitFor();
            await page.screenshot({ path: `${p}-23-credits.png` });
            await page.getByRole('button', { name: 'Dobít' }).click();
            await page.getByAltText('QR kód pro platbu').waitFor();
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${p}-24-topup.png` });
        });
    });
}
