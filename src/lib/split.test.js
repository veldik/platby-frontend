import { describe, expect, it } from 'vitest';
import { amountFor, newSplit, shareOf, splitRows } from './split.js';

describe('split', () => {
    it('splits the total including the admin by default', () => {
        const s = newSplit();
        s.total = '1350';
        s.selected = {
            1: { amount: '', edited: false },
            2: { amount: '', edited: false },
            3: { amount: '', edited: false },
        };
        expect(shareOf(s)).toBe(338);
        expect(splitRows(s)).toEqual({
            rows: [
                { id: 1, amount: 338 },
                { id: 2, amount: 338 },
                { id: 3, amount: 338 },
            ],
            valid: true,
            sum: 1014,
        });
    });

    it('excludes the admin when they do not pay', () => {
        const s = newSplit();
        s.total = '900';
        s.includeMe = false;
        s.selected = { 1: { amount: '', edited: false }, 2: { amount: '', edited: false } };
        expect(shareOf(s)).toBe(450);
    });

    it('keeps manually edited amounts and accepts decimal comma', () => {
        const s = newSplit();
        s.total = '1000';
        s.selected = { 1: { amount: '120,50', edited: true }, 2: { amount: '', edited: false } };
        expect(amountFor(s, '1')).toBe('120,50');
        expect(amountFor(s, '2')).toBe('334');
        expect(splitRows(s).rows[0]).toEqual({ id: 1, amount: 120.5 });
    });

    it('sums amounts in the total and per payer', () => {
        const s = newSplit();
        s.total = '500+400';
        s.selected = { 1: { amount: '120+45,50', edited: true }, 2: { amount: '', edited: false } };
        expect(splitRows(s).rows).toEqual([
            { id: 1, amount: 165.5 },
            { id: 2, amount: 300 },
        ]);
    });

    it('is invalid with no payers or missing amounts', () => {
        const s = newSplit();
        expect(splitRows(s).valid).toBe(false);
        s.selected = { 1: { amount: '', edited: false } };
        expect(splitRows(s).valid).toBe(false);
        s.selected[1] = { amount: 'abc', edited: true };
        expect(splitRows(s).valid).toBe(false);
        s.selected[1] = { amount: '50', edited: true };
        expect(splitRows(s).valid).toBe(true);
    });
});
