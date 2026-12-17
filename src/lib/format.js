const moneyFormat = new Intl.NumberFormat('cs-CZ', {
    style: 'currency',
    currency: 'CZK',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

/** Částka v Kč; desetinná místa jen když nejsou nulová ("1 350 Kč", "12,50 Kč"). */
export function money(value) {
    const n = Number(value ?? 0);
    if (!Number.isFinite(n)) return moneyFormat.format(0);
    const rounded = Math.round(n * 100) / 100;
    if (Number.isInteger(rounded)) return moneyFormat.format(rounded);
    return new Intl.NumberFormat('cs-CZ', {
        style: 'currency',
        currency: 'CZK',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(rounded);
}

/**
 * Převede text z pole pro částku na číslo. Česká klávesnice na iOS dává
 * desetinnou čárku, lidé píšou mezery mezi tisíci a občas "Kč".
 * Vrací null, když vstup není číslo.
 */
export function parseAmount(input) {
    if (typeof input === 'number') return Number.isFinite(input) ? input : null;
    if (input == null) return null;
    const cleaned = String(input)
        .replace(/kč/gi, '')
        .replace(/[\s  ]/g, '')
        .replace(',', '.');
    if (cleaned === '' || !/^-?\d*\.?\d+$|^-?\d+\.$/.test(cleaned)) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
}

/** Je v poli součet ("120+45,50")? */
export function isSum(input) {
    return typeof input === 'string' && input.includes('+');
}

/**
 * Jako parseAmount, ale umí i sčítání: "120+45,50+30" → 195.5.
 * Nedopsané plus na konci nebo mezi čísly se přeskočí, aby součet
 * fungoval už během psaní. Vrací null, když některý sčítanec není číslo.
 */
export function parseSum(input) {
    if (!isSum(input)) return parseAmount(input);
    const parts = input.split('+').filter((p) => p.trim() !== '');
    if (parts.length === 0) return null;
    let sum = 0;
    for (const part of parts) {
        const n = parseAmount(part);
        if (n == null) return null;
        sum += n;
    }
    return Math.round(sum * 100) / 100;
}

/** Česká deklinace podle počtu: 1 platba, 2–4 platby, 5+ plateb. */
export function declension(count, one, few, many) {
    const n = Math.abs(Number(count));
    if (n === 1) return one;
    if (n >= 2 && n <= 4) return few;
    return many;
}

export function plural(count, one, few, many) {
    return `${count} ${declension(count, one, few, many)}`;
}

/** Datum z ISO řetězce nebo unixového času v sekundách. */
export function toDate(value) {
    if (value == null || value === '') return null;
    if (typeof value === 'number') return new Date(value * 1000);
    if (/^\d+$/.test(String(value))) return new Date(Number(value) * 1000);
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
}

const dateFormat = new Intl.DateTimeFormat('cs-CZ', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
});
const dateTimeFormat = new Intl.DateTimeFormat('cs-CZ', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
});

export function date(value) {
    const d = toDate(value);
    return d ? dateFormat.format(d) : '';
}

export function dateTime(value) {
    const d = toDate(value);
    return d ? dateTimeFormat.format(d) : '';
}

const rtf = new Intl.RelativeTimeFormat('cs', { numeric: 'auto' });
const UNITS = [
    ['year', 365 * 24 * 3600],
    ['month', 30 * 24 * 3600],
    ['week', 7 * 24 * 3600],
    ['day', 24 * 3600],
    ['hour', 3600],
    ['minute', 60],
];

/** "za 3 dny", "před 2 hodinami", "zítra". */
export function relative(value, now = Date.now()) {
    const d = toDate(value);
    if (!d) return '';
    const diff = (d.getTime() - now) / 1000;
    for (const [unit, seconds] of UNITS) {
        if (Math.abs(diff) >= seconds) {
            return rtf.format(Math.round(diff / seconds), unit);
        }
    }
    return rtf.format(Math.round(diff / 60), 'minute');
}

export const CRON_PRESETS = [
    { value: '0 10 * * *', label: 'Každý den v 10:00' },
    { value: '0 10 * * 1', label: 'Každé pondělí v 10:00' },
    { value: '0 10 1 * *', label: 'Každý měsíc 1. v 10:00' },
];

const WEEKDAYS = [
    'Každou neděli',
    'Každé pondělí',
    'Každé úterý',
    'Každou středu',
    'Každý čtvrtek',
    'Každý pátek',
    'Každou sobotu',
    'Každou neděli',
];

/** Lidský popis cron výrazu pro běžné tvary, jinak null. */
export function describeCron(expression) {
    if (!expression) return null;
    const parts = String(expression).trim().split(/\s+/);
    if (parts.length !== 5) return null;
    const [min, hour, dom, mon, dow] = parts;
    if (!/^\d+$/.test(min) || !/^\d+$/.test(hour)) return null;
    const time = `${Number(hour)}:${String(Number(min)).padStart(2, '0')}`;
    if (dom === '*' && mon === '*' && dow === '*') return `Každý den v ${time}`;
    if (dom === '*' && mon === '*' && /^[0-7]$/.test(dow)) return `${WEEKDAYS[Number(dow)]} v ${time}`;
    if (/^\d+$/.test(dom) && mon === '*' && dow === '*') return `Každý měsíc ${Number(dom)}. v ${time}`;
    return null;
}

/**
 * Rovnoměrné rozdělení celkové částky. Zaokrouhluje nahoru na celé koruny,
 * stejně jako původní formulář.
 */
export function splitAmount(total, people) {
    const t = parseSum(total);
    if (t == null || t <= 0 || !people) return null;
    return Math.ceil(t / people);
}

export function initials(first = '', last = '') {
    return `${first.trim().charAt(0)}${last.trim().charAt(0)}`.toUpperCase();
}

/** Stav plateb: 'paid' | 'partial' | 'unpaid' | 'empty'. */
export function paymentState(status) {
    const total = status?.total?.records ?? 0;
    const paid = status?.paid?.records ?? 0;
    if (total === 0) return 'empty';
    if (paid >= total) return 'paid';
    if (paid === 0) return 'unpaid';
    return 'partial';
}
