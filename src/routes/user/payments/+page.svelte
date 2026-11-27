<script>
    import { onMount } from 'svelte';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import PageHeader from '$lib/components/PageHeader.svelte';
    import ListSkeleton from '$lib/components/ListSkeleton.svelte';
    import ErrorState from '$lib/components/ErrorState.svelte';
    import EmptyState from '$lib/components/EmptyState.svelte';
    import StatusDot from '$lib/components/StatusDot.svelte';
    import PaySheet from '$lib/components/user/PaySheet.svelte';
    import { get } from '$lib/api';
    import { resource } from '$lib/load.svelte.js';
    import { date, money } from '$lib/format';

    const data = resource(async () => {
        const [records, me] = await Promise.all([get('payer/payments'), get('payer')]);
        return { records: records.data, credit: me.data.creditSum };
    });
    onMount(data.load);

    const unpaid = $derived(data.data?.records.filter((r) => !r.paidAt) ?? []);
    const paid = $derived(data.data?.records.filter((r) => r.paidAt) ?? []);

    let payOpen = $state(false);
    let payRecord = $state(null);
</script>

<PageHeader title="Platby" />

{#if data.loading && !data.data}
    <ListSkeleton />
{:else if data.error && !data.data}
    <ErrorState message={data.error} onretry={data.load} />
{:else if data.data && data.data.records.length === 0}
    <EmptyState title="Zatím žádné platby" text="Až ti někdo přidá platbu, objeví se tady a přijde ti e-mail." />
{:else if data.data}
    {#if unpaid.length > 0}
        <h2 class="mb-2 px-1 text-sm font-medium text-text-2">K zaplacení</h2>
        <ul class="card list mb-8 overflow-hidden" data-testid="unpaid-list">
            {#each unpaid as r (r.id)}
                <li>
                    <button
                        type="button"
                        class="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-raised"
                        onclick={() => {
                            payRecord = r;
                            payOpen = true;
                        }}
                    >
                        <div class="min-w-0 flex-1">
                            <p class="truncate font-medium">{r.payment.title}</p>
                            <p class="mt-0.5 flex items-center gap-2 text-[13px] text-text-3">
                                <StatusDot state="unpaid" />
                                {r.createdAt ? `Od ${date(r.createdAt)}` : 'Nezaplaceno'}
                            </p>
                        </div>
                        <span class="num shrink-0 font-medium">{money(r.amount)}</span>
                        <ChevronRight size={16} strokeWidth={1.5} class="shrink-0 text-text-3" />
                    </button>
                </li>
            {/each}
        </ul>
    {/if}

    {#if paid.length > 0}
        <h2 class="mb-2 px-1 text-sm font-medium text-text-2">Zaplacené</h2>
        <ul class="card list" data-testid="paid-list">
            {#each paid as r (r.id)}
                <li class="flex min-h-16 items-center gap-3 px-4 py-3">
                    <div class="min-w-0 flex-1">
                        <p class="truncate">{r.payment.title}</p>
                        <p class="mt-0.5 flex items-center gap-2 text-[13px] text-text-3">
                            <StatusDot state="paid" />
                            {date(r.paidAt)}
                        </p>
                    </div>
                    <span class="num shrink-0 text-text-2">{money(r.amount)}</span>
                </li>
            {/each}
        </ul>
    {/if}
{/if}

<PaySheet bind:open={payOpen} record={payRecord} credit={data.data?.credit ?? null} onpaid={data.refresh} />
