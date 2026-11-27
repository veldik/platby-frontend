/**
 * Jednoduchý stav načítání pro stránku: data, chyba, reload.
 * @template T
 * @param {() => Promise<T>} fetcher
 */
export function resource(fetcher) {
    const r = $state({ data: /** @type {T | null} */ (null), error: '', loading: true });
    async function load({ silent = false } = {}) {
        if (!silent) r.loading = true;
        r.error = '';
        try {
            r.data = await fetcher();
        } catch (e) {
            r.error = e?.message || 'Data se nepodařilo načíst.';
        } finally {
            r.loading = false;
        }
    }
    return {
        get data() {
            return r.data;
        },
        set data(v) {
            r.data = v;
        },
        get error() {
            return r.error;
        },
        get loading() {
            return r.loading;
        },
        load,
        /** Obnoví data bez skeletonu. */
        refresh: () => load({ silent: true }),
    };
}
