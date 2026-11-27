import { env } from '$env/dynamic/public';
import { goto } from '$app/navigation';
import Cookies from 'js-cookie';

const TOKEN = 'token';

export class ApiError extends Error {
    constructor(status, data) {
        super(data?.message || messageFor(status));
        this.status = status;
        this.data = data;
    }
}

function messageFor(status) {
    if (status === 0) return 'Server neodpovídá. Zkontroluj připojení a zkus to znovu.';
    if (status === 401) return 'Přihlášení vypršelo.';
    if (status === 403) return 'K této akci nemáš oprávnění.';
    if (status === 404) return 'Záznam neexistuje.';
    if (status === 422) return 'Zkontroluj vyplněné údaje.';
    return 'Něco se pokazilo. Zkus to za chvíli znovu.';
}

export function getToken() {
    return Cookies.get(TOKEN);
}

export function setToken(token) {
    Cookies.set(TOKEN, token, { expires: 365, sameSite: 'lax' });
}

export function clearToken() {
    Cookies.remove(TOKEN);
}

function url(path, query) {
    const base = (env.PUBLIC_API_URL || '').replace(/\/+$/, '');
    const u = /^https?:\/\//.test(path) ? new URL(path) : new URL(`${base}/${path.replace(/^\/+/, '')}`);
    if (query) {
        for (const [k, v] of Object.entries(query)) {
            if (v != null && v !== '') u.searchParams.set(k, String(v));
        }
    }
    return u.toString();
}

/**
 * Volání backendu. Vrací rozparsovaný JSON, při chybě hází ApiError.
 * 401 mimo přihlášení odhlásí a vrátí na úvodní stránku.
 */
export async function api(path, { method = 'GET', body, query, auth = true } = {}) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const token = getToken();
    if (auth && token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
        res = await fetch(url(path, query), {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            signal: AbortSignal.timeout(15000),
        });
    } catch {
        throw new ApiError(0);
    }

    let data = null;
    const text = await res.text();
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = null;
        }
    }

    if (!res.ok) {
        if (res.status === 401 && auth) {
            clearToken();
            goto('/');
        }
        throw new ApiError(res.status, data);
    }
    return data;
}

export const get = (path, query) => api(path, { query });
export const post = (path, body = {}) => api(path, { method: 'POST', body });
export const put = (path, body = {}) => api(path, { method: 'PUT', body });
export const del = (path) => api(path, { method: 'DELETE' });
