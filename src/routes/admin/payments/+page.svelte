<script>
    import { onMount } from 'svelte';
    import Plus from '@lucide/svelte/icons/plus';
    import PageHeader from '#lib/components/PageHeader.svelte';
    import ListSkeleton from '#lib/components/ListSkeleton.svelte';
    import ErrorState from '#lib/components/ErrorState.svelte';
    import EmptyState from '#lib/components/EmptyState.svelte';
    import StatusDot from '#lib/components/StatusDot.svelte';
    import NewPaymentSheet from '#lib/components/admin/NewPaymentSheet.svelte';
    import PaymentDetailSheet from '#lib/components/admin/PaymentDetailSheet.svelte';
    import { get } from '#lib/api';
    import { money, paymentState } from '#lib/format';
    import { toast } from '#lib/toast.svelte.js';

    let items = $state([]);
    let next = $state(null);
    let total = $state(null);
    let loading = $state(true);
    let loadingMore = $state(false);
    let error = $state('');

    let newOpen = $state(false);
    let detailOpen = $state(false);
    let detailId = $state(null);

    async function load() {
        error = '';
        try {
            const res = await get('admin/payments');
            items = res.data;
            next = res.links?.next ?? null;
            total = res.meta?.total ?? null;
        } catch (e) {
            error = e.message;
        } finally {
            loading = false;
        }
    }

    /** Po změně znovu načte všechny už zobrazené stránky. */
    async function reload() {
        const pages = Math.max(1, Math.ceil(items.length / 15));
        try {
            let res = await get('admin/payments');
            let all = res.data;
            for (let p = 2; p <= pages && res.links?.next; p++) {
                res = await get(res.links.next);
                all = all.concat(res.data);
            }
            items = all;
            next = res.links?.next ?? null;
            total = res.meta?.total ?? null;
        } catch (e) {
            toast.error(e.message);
        }
    }

    async function loadMore() {
        if (!next) return;
        loadingMore = true;
        try {
            const res = await get(next);
            items = items.concat(res.data);
            next = res.links?.next ?? null;
        } catch (e) {
            toast.error(e.message);
        } finally {
            loadingMore = false;
        }
    }

    function openDetail(id) {
        detailId = id;
        detailOpen = true;
    }

    onMount(load);
</script>

<PageHeader title="Platby" subtitle={total != null ? `${total} celkem` : ''}>
    {#snippet action()}
        <button type="button" class="btn btn-primary" onclick={() => (newOpen = true)}>
            <Plus size={18} strokeWidth={1.5} /> Nová
        </button>
    {/snippet}
</PageHeader>

{#if loading}
    <ListSkeleton />
{:else if error}
    <ErrorState message={error} onretry={load} />
{:else if items.length === 0}
    <EmptyState title="Zatím žádné platby" text="Vytvoř první platbu a rozděl ji mezi platiče.">
        <button type="button" class="btn btn-primary" onclick={() => (newOpen = true)}>Nová platba</button>
    </EmptyState>
{:else}
    <ul class="card list overflow-hidden" data-testid="payments-list">
        {#each items as p (p.id)}
            {@const state = paymentState(p.status)}
            <li>
                <button
                    type="button"
                    class="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-raised"
                    onclick={() => openDetail(p.id)}
                >
                    <div class="min-w-0 flex-1">
                        <p class="truncate font-medium">{p.title}</p>
                        <p class="mt-0.5 flex items-center gap-2 text-[13px] text-text-3">
                            <StatusDot {state} />
                            <span class="num">{p.status.paid.records} z {p.status.total.records} zaplaceno</span>
                        </p>
                    </div>
                    <div class="shrink-0 text-right">
                        <p class="num">{money(p.status.total.amount)}</p>
                        {#if state !== 'paid' && state !== 'empty'}
                            <p class="num mt-0.5 text-[13px] text-text-3">zbývá {money(p.status.unpaid.amount)}</p>
                        {/if}
                    </div>
                </button>
            </li>
        {/each}
    </ul>
    {#if next}
        <button type="button" class="btn btn-secondary mt-4 w-full" disabled={loadingMore} onclick={loadMore}>
            {loadingMore ? 'Načítám…' : 'Načíst další'}
        </button>
    {/if}
{/if}

<NewPaymentSheet bind:open={newOpen} oncreated={reload} />
<PaymentDetailSheet bind:open={detailOpen} paymentId={detailId} onchange={reload} />
