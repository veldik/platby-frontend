import { test, expect, loginAs } from './fixtures.js';

test('wrong password shows an error', async ({ page, db }) => {
    await page.goto('/');
    await page.getByLabel('E-mail').fill('admin@example.cz');
    await page.getByLabel('Heslo').fill('spatne');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    await expect(page.getByRole('alert')).toHaveText('Nesprávný e-mail nebo heslo.');
    await expect(page).toHaveURL('/');
});

test('admin logs in, lands on overview and logs out', async ({ page, db }) => {
    await page.goto('/');
    await page.getByLabel('E-mail').fill('admin@example.cz');
    await page.getByLabel('Heslo').fill('heslo123');
    await page.getByRole('button', { name: 'Přihlásit se' }).click();
    await expect(page).toHaveURL('/admin');
    await expect(page.getByTestId('unpaid-total')).toContainText('Kč');
    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === 'token')?.value).toBe('tok-admin');

    await page.getByRole('link', { name: 'Odhlásit' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: 'Přihlášení' })).toBeVisible();
    expect((await page.context().cookies()).find((c) => c.name === 'token')).toBeUndefined();
});

test('payer logs in and lands on their overview', async ({ page, db }) => {
    await page.goto('/');
    await page.getByLabel('E-mail').fill('petr@example.cz');
    await page.getByLabel('Heslo').fill('heslo123');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/user');
    await expect(page.getByTestId('to-pay')).toHaveText(/338\sKč/);
});

test('signed-in user visiting login is redirected', async ({ page, db }) => {
    await loginAs(page, 'user');
    await page.goto('/');
    await expect(page).toHaveURL('/user');
});

test('anonymous visitor is sent to login', async ({ page, db }) => {
    await page.goto('/admin/payers');
    await expect(page).toHaveURL('/');
});

test('payer cannot open admin pages', async ({ page, db }) => {
    await loginAs(page, 'user');
    await page.goto('/admin');
    await expect(page).toHaveURL('/user');
});

test('expired token logs out', async ({ page, db }) => {
    await page.context().addCookies([{ name: 'token', value: 'stary', url: 'http://localhost:4173' }]);
    await page.goto('/user/payments');
    await expect(page).toHaveURL('/');
});

test('forgot password: success and server error message', async ({ page, db }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Zapomenuté heslo' }).click();
    await expect(page.getByRole('heading', { name: 'Nastavení hesla' })).toBeVisible();
    await page.getByLabel('E-mail').fill('cizi@example.cz');
    await page.getByRole('button', { name: 'Poslat odkaz' }).click();
    await expect(page.getByRole('alert')).toContainText('Pro registraci je třeba být uveden v seznamu platičů');

    await page.getByLabel('E-mail').fill('jana@example.cz');
    await page.getByRole('button', { name: 'Poslat odkaz' }).click();
    await expect(page.getByRole('status')).toContainText('jana@example.cz');
    expect(db.calls.filter((c) => c.path === 'change-password').at(-1).body).toEqual({ email: 'jana@example.cz' });
});

test('reset password validates match and sends token', async ({ page, db }) => {
    await page.goto('/auth/reset-password/platny-token');
    await page.getByLabel('Nové heslo').fill('noveheslo');
    await page.getByLabel('Heslo znovu').fill('jineheslo');
    await expect(page.getByText('Hesla se neshodují')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nastavit heslo' })).toBeDisabled();
    await page.getByLabel('Heslo znovu').fill('noveheslo');
    await page.getByRole('button', { name: 'Nastavit heslo' }).click();
    await expect(page.getByRole('status')).toContainText('Heslo je nastavené');
    expect(db.calls.at(-1).body).toEqual({
        password: 'noveheslo',
        password_confirmation: 'noveheslo',
        token: 'platny-token',
    });
});

test('reset password with invalid token shows server message', async ({ page, db }) => {
    await page.goto('/auth/reset-password/neplatny');
    await page.getByLabel('Nové heslo').fill('noveheslo');
    await page.getByLabel('Heslo znovu').fill('noveheslo');
    await page.getByRole('button', { name: 'Nastavit heslo' }).click();
    await expect(page.getByRole('alert')).toHaveText('Odkaz pro obnovu hesla není platný.');
});
