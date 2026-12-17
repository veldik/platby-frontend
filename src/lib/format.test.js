import { describe, expect, it } from 'vitest';
import {
    declension,
    describeCron,
    money,
    isSum,
    parseAmount,
    parseSum,
    paymentState,
    plural,
    relative,
    splitAmount,
    toDate,
} from './format.js';

const nbsp = (s) => s.replace(/[  ]/g, ' ');

describe('money', () => {
    it('formats whole crowns without decimals', () => {
        expect(nbsp(money(1350))).toBe('1 350 Kč');
        expect(nbsp(money('450.00'))).toBe('450 Kč');
    });
    it('keeps two decimals for fractional amounts', () => {
        expect(nbsp(money(12.5))).toBe('12,50 Kč');
    });
    it('handles negatives, null and garbage', () => {
        expect(nbsp(money(-25))).toBe('-25 Kč');
        expect(nbsp(money(null))).toBe('0 Kč');
        expect(nbsp(money('abc'))).toBe('0 Kč');
    });
});

describe('parseAmount', () => {
    it('accepts Czech decimal comma and spaces', () => {
        expect(parseAmount('1 350,50')).toBe(1350.5);
        expect(parseAmount('12,5')).toBe(12.5);
        expect(parseAmount('450 Kč')).toBe(450);
        expect(parseAmount('1 000')).toBe(1000);
    });
    it('accepts plain numbers', () => {
        expect(parseAmount('200')).toBe(200);
        expect(parseAmount(42)).toBe(42);
        expect(parseAmount('-25')).toBe(-25);
    });
    it('rejects non-numbers', () => {
        expect(parseAmount('')).toBeNull();
        expect(parseAmount('abc')).toBeNull();
        expect(parseAmount('1,2,3')).toBeNull();
        expect(parseAmount(null)).toBeNull();
    });
});

describe('declension', () => {
    it('picks Czech plural forms', () => {
        expect(declension(1, 'platba', 'platby', 'plateb')).toBe('platba');
        expect(declension(3, 'platba', 'platby', 'plateb')).toBe('platby');
        expect(declension(5, 'platba', 'platby', 'plateb')).toBe('plateb');
        expect(declension(0, 'platba', 'platby', 'plateb')).toBe('plateb');
        expect(plural(2, 'platič', 'platiči', 'platičů')).toBe('2 platiči');
    });
});

describe('describeCron', () => {
    it('describes the presets', () => {
        expect(describeCron('0 10 * * *')).toBe('Každý den v 10:00');
        expect(describeCron('0 10 * * 1')).toBe('Každé pondělí v 10:00');
        expect(describeCron('0 10 1 * *')).toBe('Každý měsíc 1. v 10:00');
    });
    it('uses the right grammatical gender for weekdays', () => {
        expect(describeCron('30 8 * * 3')).toBe('Každou středu v 8:30');
        expect(describeCron('0 18 * * 5')).toBe('Každý pátek v 18:00');
    });
    it('returns null for anything unusual', () => {
        expect(describeCron('*/5 * * * *')).toBeNull();
        expect(describeCron('0 10 1 1 *')).toBeNull();
        expect(describeCron('nonsense')).toBeNull();
        expect(describeCron(null)).toBeNull();
    });
});

describe('parseSum', () => {
    it('adds amounts, including decimal commas and units', () => {
        expect(parseSum('120+45,50+30')).toBe(195.5);
        expect(parseSum('1 000 Kč + 250')).toBe(1250);
        expect(parseSum('0,1+0,2')).toBe(0.3);
    });
    it('tolerates an unfinished plus while typing', () => {
        expect(parseSum('120+')).toBe(120);
        expect(parseSum('120++30')).toBe(150);
        expect(parseSum('+')).toBeNull();
    });
    it('rejects invalid parts and leaves plain amounts alone', () => {
        expect(parseSum('120+abc')).toBeNull();
        expect(parseSum('12,5')).toBe(12.5);
        expect(parseSum('')).toBeNull();
        expect(isSum('12,5')).toBe(false);
    });
});

describe('splitAmount', () => {
    it('rounds the share up to whole crowns', () => {
        expect(splitAmount(1350, 4)).toBe(338);
        expect(splitAmount('1000', 4)).toBe(250);
    });
    it('returns null when there is nothing to split', () => {
        expect(splitAmount('', 3)).toBeNull();
        expect(splitAmount(100, 0)).toBeNull();
    });
});

describe('dates', () => {
    it('reads unix seconds and ISO strings', () => {
        expect(toDate(1700000000)?.toISOString()).toBe('2023-11-14T22:13:20.000Z');
        expect(toDate('2024-01-02T10:00:00Z')?.toISOString()).toBe('2024-01-02T10:00:00.000Z');
        expect(toDate(null)).toBeNull();
        expect(toDate('nope')).toBeNull();
    });
    it('formats relative time in Czech', () => {
        const now = Date.UTC(2026, 0, 1);
        expect(relative(now / 1000 + 3 * 86400, now)).toBe('za 3 dny');
        expect(relative(now / 1000 + 86400, now)).toBe('zítra');
        expect(relative(now / 1000 - 2 * 3600, now)).toBe('před 2 hodinami');
    });
});

describe('paymentState', () => {
    const s = (paid, total) => ({ paid: { records: paid }, total: { records: total } });
    it('classifies payment progress', () => {
        expect(paymentState(s(3, 3))).toBe('paid');
        expect(paymentState(s(0, 3))).toBe('unpaid');
        expect(paymentState(s(1, 3))).toBe('partial');
        expect(paymentState(s(0, 0))).toBe('empty');
    });
});
