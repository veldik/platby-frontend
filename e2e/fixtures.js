import { test as base, expect } from '@playwright/test';
import { API, handle, seed } from './mock-api.js';

export const test = base.extend({
    db: async ({ page }, use) => {
        const db = seed();
        await page.route(`${API}/**`, async (route) => {
            const req = route.request();
            if (req.method() === 'OPTIONS') {
                return route.fulfill({ status: 204, headers: cors() });
            }
            let body;
            try {
                body = req.postDataJSON();
            } catch {
                body = undefined;
            }
            const res = handle(db, req.method(), req.url(), await req.allHeaders(), body);
            await route.fulfill({ ...res, headers: cors() });
        });
        await use(db);
    },
});

function cors() {
    return {
        'access-control-allow-origin': '*',
        'access-control-allow-headers': '*',
        'access-control-allow-methods': '*',
    };
}

export async function loginAs(page, role) {
    await page
        .context()
        .addCookies([
            { name: 'token', value: role === 'admin' ? 'tok-admin' : 'tok-user', url: 'http://localhost:4173' },
        ]);
}

/** Stránka se nesmí dát posouvat do strany. */
export async function expectNoHorizontalScroll(page) {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
}

export { expect };
