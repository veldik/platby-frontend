import { test, expect, loginAs, expectNoHorizontalScroll } from './fixtures.js';

const adminPages = ['/admin', '/admin/payments', '/admin/payers', '/admin/period-payments'];
const userPages = ['/user', '/user/payments', '/user/credits'];

test('public pages fit the screen', async ({ page, db }) => {
    for (const path of ['/', '/auth/forgot-password', '/auth/reset-password/x']) {
        await page.goto(path);
        await expect(page.locator('h1')).toBeVisible();
        await expectNoHorizontalScroll(page);
    }
});

for (const [role, pages] of [
    ['admin', adminPages],
    ['user', userPages],
]) {
    test(`${role}: every page fits, has a title and the right navigation`, async ({ page, db, isMobile }) => {
        await loginAs(page, role);
        for (const path of pages) {
            await page.goto(path);
            await expect(page.locator('h1')).toBeVisible();
            await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
            await expectNoHorizontalScroll(page);
            await expect(page).toHaveTitle(/· platby$/);

            const nav = page.getByRole('navigation', { name: 'Hlavní navigace' }).filter({ visible: true });
            await expect(nav).toHaveCount(1);
            await expect(nav.locator('a[aria-current="page"]')).toHaveCount(1);
            if (isMobile) {
                // spodní lišta: dost velké cíle pro palec
                const box = await nav.boundingBox();
                const viewport = page.viewportSize();
                expect(box.y + box.height).toBeGreaterThanOrEqual(viewport.height - 1);
                for (const link of await nav.locator('a').all()) {
                    const b = await link.boundingBox();
                    expect(b.height).toBeGreaterThanOrEqual(44);
                }
            }
        }
    });
}

test('tab bar navigates between sections', async ({ page, db, isMobile }) => {
    test.skip(!isMobile, 'tab bar is mobile only');
    await loginAs(page, 'admin');
    await page.goto('/admin');
    const nav = page.getByRole('navigation', { name: 'Hlavní navigace' }).filter({ visible: true });
    await nav.getByRole('link', { name: 'Platiči' }).click();
    await expect(page).toHaveURL('/admin/payers');
    await expect(nav.getByRole('link', { name: 'Platiči' })).toHaveAttribute('aria-current', 'page');
    await nav.getByRole('link', { name: 'Pravidelné' }).click();
    await expect(page.locator('h1')).toHaveText('Pravidelné platby');
});

test('inputs are at least 16px so iOS does not zoom', async ({ page, db }) => {
    await loginAs(page, 'admin');
    await page.goto('/admin/payments');
    await page.getByRole('button', { name: 'Nová' }).click();
    const sizes = await page
        .locator('dialog[open] input:not([type=checkbox]), dialog[open] select')
        .evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(sizes.length).toBeGreaterThanOrEqual(3);
    for (const s of sizes) expect(s).toBeGreaterThanOrEqual(16);
});

test('sheet is anchored to the bottom on phones and closes with Escape and backdrop', async ({
    page,
    db,
    isMobile,
}) => {
    await loginAs(page, 'admin');
    await page.goto('/admin/payers');
    await page.getByRole('button', { name: /Jana Nováková/ }).click();
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(400);
    const box = await dialog.boundingBox();
    const vp = page.viewportSize();
    if (isMobile) {
        expect(Math.round(box.width)).toBe(vp.width);
        expect(Math.round(box.y + box.height)).toBeGreaterThanOrEqual(vp.height - 1);
    } else {
        expect(box.width).toBeLessThanOrEqual(440);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    await page.getByRole('button', { name: /Jana Nováková/ }).click();
    await expect(page.locator('dialog[open]')).toBeVisible();
    await page.mouse.click(vp.width / 2, 10);
    await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('long sheet scrolls inside and keeps the action button reachable', async ({ page, db }) => {
    for (let i = 0; i < 15; i++)
        db.payers.push({ id: 100 + i, firstName: 'Host', lastName: `Číslo ${i + 1}`, email: `host${i}@example.cz` });
    await loginAs(page, 'admin');
    await page.goto('/admin/payments');
    await page.getByRole('button', { name: 'Nová' }).click();
    const s = page.locator('dialog[open]');
    await s.getByPlaceholder('Hledat').fill('15');
    await expect(s.locator('fieldset label')).toHaveCount(1);
    await s.getByPlaceholder('Hledat').fill('');
    await s.getByText('Host Číslo 15').click();
    const btn = page.getByRole('button', { name: 'Vytvořit platbu' });
    await expect(btn).toBeInViewport();
    await expectNoHorizontalScroll(page);
});
