<script>
    import { onMount } from 'svelte';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import PageHeader from '$lib/components/PageHeader.svelte';
    import ErrorState from '$lib/components/ErrorState.svelte';
    import { get } from '$lib/api';
    import { resource } from '$lib/load.svelte.js';
    import { money, plural } from '$lib/format';

    const stats = resource(async () => (await get('admin/stats')).data);
    onMount(stats.load);

    const s = $derived(stats.data);
    const paidShare = $derived(s && s.total.amount > 0 ? Math.round((s.paid.amount / s.total.amount) * 100) : 0);
</script>

<PageHeader title="Přehled" />

{#if stats.loading && !s}
    <div class="card h-[188px]" aria-busy="true" aria-label="Načítám"></div>
{:else if stats.error && !s}
    <ErrorState message={stats.error} onretry={stats.load} />
{:else if s}
    <section class="card p-5" aria-labelledby="unpaid-label">
        <p id="unpaid-label" class="text-sm text-text-2">Čeká na zaplacení</p>
        <p class="num mt-1 text-[32px] leading-[38px] font-medium tracking-[-0.01em]" data-testid="unpaid-total">
            {money(s.unpaid.amount)}
        </p>
        <p class="mt-1 text-sm text-text-3">
            {plural(s.unpaid.records, 'nezaplacený záznam', 'nezaplacené záznamy', 'nezaplacených záznamů')}
        </p>

        <div class="mt-5" role="img" aria-label="Zaplaceno {paidShare} % z celkové částky">
            <div class="h-2 overflow-hidden rounded-[4px] bg-raised">
                <div class="h-full rounded-[4px] bg-accent" style="width: {paidShare}%"></div>
            </div>
            <div class="num mt-2 flex justify-between text-[13px] text-text-3">
                <span>Zaplaceno {money(s.paid.amount)}</span>
                <span>z {money(s.total.amount)}</span>
            </div>
        </div>
    </section>

    <section class="card list mt-4">
        <a
            href="/admin/payments"
            class="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-raised"
        >
            <span class="flex-1">Platby</span>
            <span class="num text-text-2">{s.payments}</span>
            <ChevronRight size={16} strokeWidth={1.5} class="text-text-3" />
        </a>
        <a
            href="/admin/payers"
            class="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-raised"
        >
            <span class="flex-1">Platiči</span>
            <span class="num text-text-2">{s.payers}</span>
            <ChevronRight size={16} strokeWidth={1.5} class="text-text-3" />
        </a>
    </section>

    <section class="card mt-4 px-4 py-2 text-[15px]">
        <div class="leader py-2.5">
            <span class="text-text-2">Platební záznamy</span>
            <span class="num">{s.total.records}</span>
        </div>
        <div class="leader py-2.5">
            <span class="text-text-2">Zaplacené záznamy</span>
            <span class="num">{s.paid.records}</span>
        </div>
        <div class="leader py-2.5">
            <span class="text-text-2">Kredity celkem</span>
            <span class="num">{money(s.credits.amount.total)}</span>
        </div>
        <div class="leader py-2.5">
            <span class="text-text-2">Pohyby kreditů</span>
            <span class="num">{s.credits.records.total}</span>
        </div>
        <div class="leader py-2.5">
            <span class="text-text-2">Uživatelé</span>
            <span class="num">{s.users.total}</span>
        </div>
    </section>
    <p class="mt-3 px-1 text-[13px] text-text-3">
        {plural(s.users.admins, 'admin', 'admini', 'adminů')} a {plural(s.users.users, 'platič', 'platiči', 'platičů')} s
        účtem
    </p>
{/if}
