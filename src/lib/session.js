import { goto } from '$app/navigation';
import { get, getToken } from '#lib/api';

export function homeFor(role) {
    return role === 'admin' ? '/admin' : '/user';
}

/**
 * Ověří přihlášení a roli.
 * Vrací uživatele, null když přesměrovává, a hází při výpadku spojení.
 * @param {'admin' | 'user'} role
 */
export async function requireRole(role) {
    if (!getToken()) {
        goto('/', { replaceState: true });
        return null;
    }
    try {
        const user = await get('user');
        if (user?.role !== role) {
            goto(user?.role ? homeFor(user.role) : '/', { replaceState: true });
            return null;
        }
        return user;
    } catch (e) {
        if (e?.status === 401) return null; // api() už přesměrovalo
        throw e;
    }
}

/** Na veřejných stránkách: přihlášeného pošle rovnou do jeho části. */
export async function redirectIfSignedIn() {
    if (!getToken()) return;
    try {
        const user = await get('user');
        if (user?.role) goto(homeFor(user.role), { replaceState: true });
    } catch {
        /* neplatný token – zůstaň na přihlášení */
    }
}
