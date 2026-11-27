<script>
    import { onMount } from 'svelte';
    import Plus from '@lucide/svelte/icons/plus';
    import Search from '@lucide/svelte/icons/search';
    import PageHeader from '$lib/components/PageHeader.svelte';
    import ListSkeleton from '$lib/components/ListSkeleton.svelte';
    import ErrorState from '$lib/components/ErrorState.svelte';
    import EmptyState from '$lib/components/EmptyState.svelte';
    import StatusDot from '$lib/components/StatusDot.svelte';
    import PayerFormSheet from '$lib/components/admin/PayerFormSheet.svelte';
    import PayerDetailSheet from '$lib/components/admin/PayerDetailSheet.svelte';
    import { get } from '$lib/api';
    import { resource } from '$lib/load.svelte.js';
    import { money, paymentState, plural } from '$lib/format';

    const payers = resource(async () => (await get('admin/payers')).data);
    onMount(payers.load);

    let query = $state('');
    let newOpen = $state(false);
    let detailOpen = $state(false);
    let detailId = $state(null);

    // Detail ukazuje vždy aktuální verzi platiče z načteného seznamu.
    const detail = $derived(payers.data?.find((p) => p.id === detailId) ?? null);
    const filtered = $derived.by(() => {
        const list = [...(payers.data ?? [])].sort((a, b) =>
            `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, 'cs')
        );
        const q = query.trim().toLocaleLowerCase('cs');
        return q
            ? list.filter((p) => `${p.firstName} ${p.lastName} ${p.email}`.toLocaleLowerCase('cs').includes(q))
            : list;
    });

    function openDetail(id) {
        detailId = id;
        detailOpen = true;
    }
</script>

<PageHeader title="Platiči" subtitle={payers.data ? plural(payers.data.length, 'platič', 'platiči', 'platičů') : ''}>
    {#snippet action()}
        <button type="button" class="btn btn-primary" onclick={() => (newOpen = true)}>
            <Plus size={18} strokeWidth={1.5} /> Nový
        </button>
    {/snippet}
</PageHeader>

{#if payers.loading && !payers.data}
    <ListSkeleton />
{:else if payers.error && !payers.data}
    <ErrorState message={payers.error} onretry={payers.load} />
{:else if payers.data?.length === 0}
    <EmptyState title="Zatím žádní platiči" text="Přidej lidi, mezi které budeš dělit platby.">
        <button type="button" class="btn btn-primary" onclick={() => (newOpen = true)}>Nový platič</button>
    </EmptyState>
{:else if payers.data}
    {#if payers.data.length > 6}
        <div class="relative mb-4">
            <Search
                size={16}
                strokeWidth={1.5}
                class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-3"
            />
            <input
                class="input pl-9"
                type="search"
                placeholder="Hledat"
                aria-label="Hledat platiče"
                bind:value={query}
            />
        </div>
    {/if}
    <ul class="card list overflow-hidden" data-testid="payers-list">
        {#each filtered as p (p.id)}
            {@const state = paymentState(p.status)}
            <li>
                <button
                    type="button"
                    class="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-raised"
                    onclick={() => openDetail(p.id)}
                >
                    <div class="min-w-0 flex-1">
                        <p class="truncate font-medium">{p.firstName} {p.lastName}</p>
                        <p class="mt-0.5 flex items-center gap-2 text-[13px] text-text-3">
                            <StatusDot {state} />
                            <span class="num truncate">
                                {#if state === 'empty'}Žádné platby{:else if p.status.unpaid.amount > 0}Dluží {money(
                                        p.status.unpaid.amount
                                    )}{:else}Vše zaplaceno{/if}
                            </span>
                        </p>
                    </div>
                    <div class="shrink-0 text-right">
                        <p class="num">{money(p.creditSum)}</p>
                        <p class="mt-0.5 text-[13px] text-text-3">kredit</p>
                    </div>
                </button>
            </li>
        {:else}
            <li class="px-4 py-6 text-center text-sm text-text-3">Nikdo neodpovídá hledání</li>
        {/each}
    </ul>
{/if}

<PayerFormSheet bind:open={newOpen} onsaved={payers.refresh} />
<PayerDetailSheet bind:open={detailOpen} payer={detail} onchange={payers.refresh} />
