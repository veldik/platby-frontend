<script>
    import { onMount } from 'svelte';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import PageHeader from '#lib/components/PageHeader.svelte';
    import ErrorState from '#lib/components/ErrorState.svelte';
    import { get } from '#lib/api';
    import { resource } from '#lib/load.svelte.js';
    import { money, plural } from '#lib/format';

    const me = resource(async () => (await get('payer')).data);
    onMount(me.load);

    const s = $derived(me.data?.status);
</script>

<PageHeader title="Přehled" />

{#if me.loading && !me.data}
    <div class="card h-[172px]" aria-busy="true" aria-label="Načítám"></div>
{:else if me.error && !me.data}
    <ErrorState message={me.error} onretry={me.load} />
{:else if s}
    <section class="card p-5">
        <p class="text-sm text-text-2">K zaplacení</p>
        <p class="num mt-1 text-[32px] leading-[38px] font-medium tracking-[-0.01em]" data-testid="to-pay">
            {money(s.unpaid.amount)}
        </p>
        {#if s.unpaid.records > 0}
            <p class="mt-1 text-sm text-text-3">
                {plural(s.unpaid.records, 'nezaplacená platba', 'nezaplacené platby', 'nezaplacených plateb')}
            </p>
            <a href="/user/payments" class="btn btn-primary mt-5 w-full">Zaplatit</a>
        {:else}
            <p class="mt-1 text-sm text-text-3">Máš všechno zaplacené</p>
        {/if}
    </section>

    <section class="card list mt-4 overflow-hidden">
        <a
            href="/user/credits"
            class="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-raised"
        >
            <span class="flex-1">Kredit</span>
            <span class="num {me.data.creditSum < 0 ? 'text-neg' : 'text-text'}">{money(me.data.creditSum)}</span>
            <ChevronRight size={16} strokeWidth={1.5} class="text-text-3" />
        </a>
        <a
            href="/user/payments"
            class="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-raised"
        >
            <span class="flex-1">Zaplaceno</span>
            <span class="num text-text-2">{money(s.paid.amount)}</span>
            <ChevronRight size={16} strokeWidth={1.5} class="text-text-3" />
        </a>
    </section>
    <p class="mt-3 px-1 text-[13px] text-text-3">
        Celkem {plural(s.total.records, 'platba', 'platby', 'plateb')} za {money(s.total.amount)}
    </p>
{/if}
