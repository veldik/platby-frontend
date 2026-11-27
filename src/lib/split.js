import { parseAmount, splitAmount } from './format.js';

/** Výchozí stav dělení částky mezi platiče. */
export function newSplit() {
    return {
        total: '',
        includeMe: true,
        selected: /** @type {Record<string, {amount: string, edited: boolean}>} */ ({}),
    };
}

export function selectedCount(split) {
    return Object.keys(split.selected).length;
}

/** Podíl na jednoho podle celkové částky, nebo null. */
export function shareOf(split) {
    return splitAmount(split.total, selectedCount(split) + (split.includeMe ? 1 : 0));
}

/** Částka, kterou ukázat u platiče (ručně upravená, nebo podíl). */
export function amountFor(split, id) {
    const entry = split.selected[id];
    if (!entry) return '';
    if (entry.edited) return entry.amount;
    const share = shareOf(split);
    return share == null ? '' : String(share);
}

/**
 * Řádky k odeslání a jestli jsou platné.
 * @returns {{ rows: {id: number, amount: number}[], valid: boolean, sum: number }}
 */
export function splitRows(split) {
    const rows = [];
    let valid = selectedCount(split) > 0;
    for (const id of Object.keys(split.selected)) {
        const amount = parseAmount(amountFor(split, id));
        if (amount == null || amount <= 0) valid = false;
        rows.push({ id: Number(id), amount: amount ?? 0 });
    }
    const sum = rows.reduce((a, r) => a + r.amount, 0);
    return { rows, valid, sum };
}
