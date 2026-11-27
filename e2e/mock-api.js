// Stavový mock backendu platby (Laravel), tvary odpovědí podle
// app/Http/Resources a controllerů v repozitáři veldik/platby.
export const API = 'http://api.test';

const QR =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" shape-rendering="crispEdges"><rect width="21" height="21" fill="#fff"/><path d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0z" fill="#000"/><path d="M1 1h5v5H1zM15 1h5v5h-5zM1 15h5v5H1z" fill="#fff"/><path d="M2 2h3v3H2zM16 2h3v3h-3zM2 16h3v3H2zM9 1h2v2H9zM8 4h1v4H8zM10 9h3v1h-3zM12 12h2v3h-2zM16 9h2v2h-2zM9 15h2v3H9zM15 16h3v1h-3zM18 18h2v2h-2z" fill="#000"/></svg>'
    );

const iso = (daysAgo) => new Date(Date.now() - daysAgo * 86400000).toISOString();

export function seed() {
    const payers = [
        { id: 1, firstName: 'Jana', lastName: 'Nováková', email: 'jana@example.cz' },
        { id: 2, firstName: 'Petr', lastName: 'Svoboda', email: 'petr@example.cz' },
        { id: 3, firstName: 'Tomáš', lastName: 'Dvořák', email: 'tomas@example.cz' },
        { id: 4, firstName: 'Eva', lastName: 'Černá', email: 'eva@example.cz' },
    ];
    const payments = [
        { id: 1, title: 'Kulečník U Tří koní', description: 'Pátek, dva stoly' },
        { id: 2, title: 'Pizza na chatě', description: null },
    ];
    const titles = [
        'Benzín Šumava',
        'Lístky na koncert',
        'Bowling',
        'Nákup na grilovačku',
        'Vstupné aquapark',
        'Dárek pro Martina',
        'Fotbal hala',
        'Escape room',
        'Ubytování Krkonoše',
        'Taxi z letiště',
        'Kino',
        'Snídaně',
        'Paintball',
        'Víno na oslavu',
    ];
    titles.forEach((title, i) => payments.push({ id: 3 + i, title, description: null }));

    let rid = 1;
    const records = [
        { id: rid++, paymentId: 1, payerId: 1, amount: 338, paidAt: iso(2), createdAt: iso(5) },
        { id: rid++, paymentId: 1, payerId: 2, amount: 338, paidAt: null, createdAt: iso(5) },
        { id: rid++, paymentId: 1, payerId: 3, amount: 338, paidAt: null, createdAt: iso(5) },
        { id: rid++, paymentId: 2, payerId: 2, amount: 250, paidAt: iso(10), createdAt: iso(12) },
        { id: rid++, paymentId: 2, payerId: 4, amount: 250, paidAt: iso(9), createdAt: iso(12) },
    ];
    for (let i = 3; i < 3 + titles.length; i++) {
        records.push({
            id: rid++,
            paymentId: i,
            payerId: [1, 3, 4][i % 3],
            amount: 100 + i * 10,
            paidAt: i % 3 ? iso(i) : null,
            createdAt: iso(20 + i),
        });
    }
    const credits = [
        { id: 1, payerId: 2, amount: 500, description: 'Vklad v hotovosti', createdAt: iso(30) },
        { id: 2, payerId: 2, amount: -250, description: 'Platba Pizza na chatě', createdAt: iso(10) },
        { id: 3, payerId: 1, amount: 200, description: 'Převod z účtu', createdAt: iso(8) },
    ];
    const periodPayments = [
        {
            id: 1,
            title: 'Netflix {monthName}',
            description: 'Sdílený účet',
            cronExpression: '0 10 1 * *',
            lastRun: Math.floor(Date.now() / 1000) - 20 * 86400,
            nextRun: Math.floor(Date.now() / 1000) + 10 * 86400,
        },
        {
            id: 2,
            title: 'Spotify rodina',
            description: null,
            cronExpression: '15 9 * * 3',
            lastRun: null,
            nextRun: Math.floor(Date.now() / 1000) + 3 * 86400,
        },
    ];
    const periodPayers = [
        { id: 1, periodPaymentId: 1, payerId: 1, amount: 80 },
        { id: 2, periodPaymentId: 1, payerId: 2, amount: 80 },
    ];
    const users = [
        { id: 1, name: 'Admin', email: 'admin@example.cz', password: 'heslo123', role: 'admin', token: 'tok-admin' },
        {
            id: 2,
            name: 'Petr Svoboda',
            email: 'petr@example.cz',
            password: 'heslo123',
            role: 'user',
            token: 'tok-user',
            payerId: 2,
        },
    ];
    return { payers, payments, records, credits, periodPayments, periodPayers, users, nextId: 1000, calls: [] };
}

const sum = (xs) => xs.reduce((a, x) => a + Number(x.amount), 0);

function status(recs) {
    const paid = recs.filter((r) => r.paidAt);
    const unpaid = recs.filter((r) => !r.paidAt);
    return {
        paid: { amount: sum(paid), records: paid.length },
        unpaid: { amount: sum(unpaid), records: unpaid.length },
        total: { amount: sum(recs), records: recs.length },
    };
}

function payerRes(db, p, full = true) {
    const base = {
        id: p.id,
        fullName: `${p.firstName} ${p.lastName}`,
        firstName: p.firstName,
        lastName: p.lastName,
        email: p.email,
    };
    if (!full) return base;
    return {
        ...base,
        status: status(db.records.filter((r) => r.payerId === p.id)),
        creditSum: sum(db.credits.filter((c) => c.payerId === p.id)),
    };
}

function recordRes(db, r, { payer = false, payment = false } = {}) {
    const out = { id: r.id, amount: r.amount, paidAt: r.paidAt, createdAt: r.createdAt };
    if (payer)
        out.payer = payerRes(
            db,
            db.payers.find((p) => p.id === r.payerId),
            false
        );
    if (payment) {
        const pm = db.payments.find((x) => x.id === r.paymentId);
        out.payment = { id: pm.id, title: pm.title, description: pm.description };
    }
    return out;
}

function paymentRes(db, pm) {
    return {
        id: pm.id,
        title: pm.title,
        description: pm.description,
        status: status(db.records.filter((r) => r.paymentId === pm.id)),
    };
}

function periodRes(db, pp, withPayers = false) {
    const month = new Intl.DateTimeFormat('en', { month: 'long' }).format(new Date());
    const out = {
        id: pp.id,
        title: pp.title,
        displayTitle: pp.title.replace('{monthName}', month),
        description: pp.description,
        displayDescription: pp.description ?? '',
        cronExpression: pp.cronExpression,
        lastRun: pp.lastRun,
        nextRun: pp.nextRun,
    };
    if (withPayers) {
        out.periodPayers = db.periodPayers
            .filter((x) => x.periodPaymentId === pp.id)
            .map((x) => ({
                id: x.id,
                amount: x.amount,
                payer: payerRes(
                    db,
                    db.payers.find((p) => p.id === x.payerId),
                    false
                ),
            }));
    }
    return out;
}

const json = (status, body) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });

export function handle(db, method, url, headers, body) {
    const u = new URL(url);
    const path = u.pathname.replace(/^\/+|\/+$/g, '');
    db.calls.push({ method, path, query: Object.fromEntries(u.searchParams), body });

    if (method === 'POST' && path === 'login') {
        const user = db.users.find((x) => x.email === body?.email && x.password === body?.password);
        if (!user) return json(401, { error: 'Unauthorized' });
        return json(200, {
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
            token: user.token,
        });
    }
    if (method === 'POST' && path === 'change-password') {
        if (body?.email === 'cizi@example.cz')
            return json(401, {
                message: 'Neplatná e-mailová adresa. Pro registraci je třeba být uveden v seznamu platičů.',
            });
        return json(200, { status: 'ok' });
    }
    if (method === 'POST' && path === 'reset-password') {
        if (body?.token !== 'platny-token') return json(400, { message: 'Odkaz pro obnovu hesla není platný.' });
        return json(200, { status: 'ok' });
    }

    const token = (headers.authorization || '').replace('Bearer ', '');
    const user = db.users.find((x) => x.token === token);
    if (!user) return json(401, { message: 'Unauthenticated.' });

    if (method === 'GET' && path === 'user') {
        return json(200, { id: user.id, name: user.name, email: user.email, role: user.role });
    }

    let m;
    // ---- payer ----
    if (path.startsWith('payer')) {
        if (user.role !== 'user') return json(403, { message: 'Forbidden' });
        const me = db.payers.find((p) => p.id === user.payerId);
        if (method === 'GET' && path === 'payer') return json(200, { data: payerRes(db, me) });
        if (method === 'GET' && path === 'payer/payments')
            return json(200, {
                data: db.records
                    .filter((r) => r.payerId === me.id)
                    .reverse()
                    .map((r) => recordRes(db, r, { payment: true })),
            });
        if (method === 'GET' && path === 'payer/credits')
            return json(200, { data: db.credits.filter((c) => c.payerId === me.id).reverse() });
        if (method === 'GET' && path === 'payer/add-credits') {
            const amount = Number(u.searchParams.get('amount') || 0);
            return json(200, {
                data: {
                    qrcode: QR,
                    amount,
                    variableSymbol: me.id,
                    specificSymbol: '2',
                    accountNumber: '2501234567/2010',
                },
            });
        }
        if ((m = path.match(/^payer\/payment-record\/(\d+)\/qrcode$/)) && method === 'GET') {
            const r = db.records.find((x) => x.id === Number(m[1]) && x.payerId === me.id);
            if (!r) return json(404, { message: 'Not found' });
            return json(200, {
                data: { qrcode: QR, amount: r.amount, variableSymbol: r.id, accountNumber: '2501234567/2010' },
            });
        }
        if ((m = path.match(/^payer\/payment-record\/(\d+)\/pay$/)) && method === 'POST') {
            const r = db.records.find((x) => x.id === Number(m[1]) && x.payerId === me.id);
            if (!r) return json(404, { message: 'Not found' });
            if (r.paidAt) return json(422, { message: 'Platba již byla uhrazena.' });
            if (r.amount > sum(db.credits.filter((c) => c.payerId === me.id)))
                return json(422, { message: 'Nedosatek kreditů.' });
            r.paidAt = new Date().toISOString();
            db.credits.push({
                id: db.nextId++,
                payerId: me.id,
                amount: -r.amount,
                description: 'Platba ' + db.payments.find((p) => p.id === r.paymentId).title,
                createdAt: r.paidAt,
            });
            return json(200, { status: 'ok' });
        }
        return json(404, { message: 'Not found' });
    }

    // ---- admin ----
    if (!path.startsWith('admin/')) return json(404, { message: 'Not found' });
    if (user.role !== 'admin') return json(403, { message: 'Forbidden' });
    const p = path.slice(6);

    if (method === 'GET' && p === 'stats') {
        const s = status(db.records);
        return json(200, {
            data: {
                payments: db.payments.length,
                payers: db.payers.length,
                ...s,
                credits: {
                    amount: {
                        total: sum(db.credits),
                        deposit: sum(db.credits.filter((c) => c.amount > 0)),
                        withdraw: sum(db.credits.filter((c) => c.amount < 0)),
                    },
                    records: {
                        total: db.credits.length,
                        deposit: db.credits.filter((c) => c.amount > 0).length,
                        withdraw: db.credits.filter((c) => c.amount < 0).length,
                    },
                },
                users: { total: db.users.length, admins: 1, users: db.users.length - 1 },
            },
        });
    }

    if (p === 'payments' && method === 'GET') {
        const page = Number(u.searchParams.get('page') || 1);
        const per = 15;
        const last = Math.max(1, Math.ceil(db.payments.length / per));
        const link = (n) => `${API}/admin/payments?page=${n}`;
        return json(200, {
            data: db.payments.slice((page - 1) * per, page * per).map((pm) => paymentRes(db, pm)),
            links: {
                first: link(1),
                last: link(last),
                prev: page > 1 ? link(page - 1) : null,
                next: page < last ? link(page + 1) : null,
            },
            meta: { current_page: page, last_page: last, per_page: per, total: db.payments.length },
        });
    }
    if (p === 'payments' && method === 'POST') {
        if (!body?.title || !Array.isArray(body.payers) || body.payers.length === 0)
            return json(422, { message: 'The title field is required.', errors: {} });
        const pm = { id: db.nextId++, title: body.title, description: body.description ?? null };
        db.payments.push(pm);
        for (const x of body.payers)
            db.records.push({
                id: db.nextId++,
                paymentId: pm.id,
                payerId: x.id,
                amount: Number(x.amount),
                paidAt: null,
                createdAt: new Date().toISOString(),
            });
        return json(200, { status: 'ok' });
    }
    if ((m = p.match(/^payments\/(\d+)$/))) {
        const pm = db.payments.find((x) => x.id === Number(m[1]));
        if (!pm) return json(404, { message: 'Not found' });
        if (method === 'GET') {
            const recs = db.records.filter((r) => r.paymentId === pm.id);
            return json(200, {
                data: { ...paymentRes(db, pm), paymentRecords: recs.map((r) => recordRes(db, r, { payer: true })) },
            });
        }
        if (method === 'DELETE') {
            db.payments = db.payments.filter((x) => x !== pm);
            db.records = db.records.filter((r) => r.paymentId !== pm.id);
            return json(200, { status: 'ok' });
        }
    }
    if ((m = p.match(/^payment-record\/(\d+)\/qrcode$/)) && method === 'GET') {
        const r = db.records.find((x) => x.id === Number(m[1]));
        if (!r) return json(404, { message: 'Not found' });
        if (r.paidAt) return json(400, { status: 'error', message: 'Platební záznam je již zaplacen.' });
        return json(200, {
            data: { qrcode: QR, amount: r.amount, variableSymbol: r.id, accountNumber: '2501234567/2010' },
        });
    }
    if ((m = p.match(/^payment-record\/(\d+)\/pay$/)) && method === 'POST') {
        const r = db.records.find((x) => x.id === Number(m[1]));
        if (r.paidAt) return json(400, { status: 'error', message: 'Platební záznam je již zaplacen.' });
        r.paidAt = new Date().toISOString();
        return json(200, { status: 'ok' });
    }

    if (p === 'payers' && method === 'GET') return json(200, { data: db.payers.map((x) => payerRes(db, x)) });
    if (p === 'payers' && method === 'POST') {
        if (db.payers.some((x) => x.email === body?.email))
            return json(422, {
                message: 'The email has already been taken.',
                errors: { email: ['Tento e-mail už má jiný platič.'] },
            });
        const x = { id: db.nextId++, firstName: body.firstName, lastName: body.lastName, email: body.email };
        db.payers.push(x);
        return json(201, { data: payerRes(db, x) });
    }
    if ((m = p.match(/^payers\/(\d+)$/))) {
        const x = db.payers.find((y) => y.id === Number(m[1]));
        if (!x) return json(404, { message: 'Not found' });
        if (method === 'PUT') {
            Object.assign(x, { firstName: body.firstName, lastName: body.lastName, email: body.email });
            return json(200, { data: payerRes(db, x) });
        }
        if (method === 'DELETE') {
            db.payers = db.payers.filter((y) => y !== x);
            db.records = db.records.filter((r) => r.payerId !== x.id);
            db.credits = db.credits.filter((c) => c.payerId !== x.id);
            db.periodPayers = db.periodPayers.filter((c) => c.payerId !== x.id);
            return json(200, { status: 'ok' });
        }
    }
    if ((m = p.match(/^payers\/(\d+)\/credits$/))) {
        const id = Number(m[1]);
        if (method === 'GET') return json(200, { data: db.credits.filter((c) => c.payerId === id).reverse() });
        if (method === 'POST') {
            db.credits.push({
                id: db.nextId++,
                payerId: id,
                amount: Number(body.amount),
                description: body.description,
                createdAt: new Date().toISOString(),
            });
            return json(200, { status: 'ok' });
        }
    }

    if (p === 'period-payments' && method === 'GET')
        return json(200, { data: db.periodPayments.map((x) => periodRes(db, x)) });
    if (p === 'period-payments' && method === 'POST') {
        const x = {
            id: db.nextId++,
            title: body.title,
            description: body.description ?? null,
            cronExpression: body.cronExpression,
            lastRun: null,
            nextRun: Math.floor(Date.now() / 1000) + 86400,
        };
        db.periodPayments.push(x);
        for (const pp of body.periodPayers)
            db.periodPayers.push({
                id: db.nextId++,
                periodPaymentId: x.id,
                payerId: pp.payerId,
                amount: Number(pp.amount),
            });
        return json(200, { status: 'ok' });
    }
    if ((m = p.match(/^period-payments\/(\d+)$/))) {
        const x = db.periodPayments.find((y) => y.id === Number(m[1]));
        if (!x) return json(404, { message: 'Not found' });
        if (method === 'GET') return json(200, { data: periodRes(db, x, true) });
        if (method === 'DELETE') {
            db.periodPayments = db.periodPayments.filter((y) => y !== x);
            return json(200, { status: 'ok' });
        }
    }
    if ((m = p.match(/^period-payment\/(\d+)\/add-payer$/)) && method === 'POST') {
        db.periodPayers.push({
            id: db.nextId++,
            periodPaymentId: Number(m[1]),
            payerId: body.payerId,
            amount: Number(body.amount),
        });
        return json(200, { status: 'ok' });
    }
    if ((m = p.match(/^period-payment-payer\/(\d+)$/)) && method === 'DELETE') {
        db.periodPayers = db.periodPayers.filter((y) => y.id !== Number(m[1]));
        return json(200, { status: 'ok' });
    }
    return json(404, { message: 'Not found' });
}
