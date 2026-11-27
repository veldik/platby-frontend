<script>
    import { onMount } from 'svelte';
    import Plus from '@lucide/svelte/icons/plus';
    import PageHeader from '$lib/components/PageHeader.svelte';
    import ListSkeleton from '$lib/components/ListSkeleton.svelte';
    import ErrorState from '$lib/components/ErrorState.svelte';
    import EmptyState from '$lib/components/EmptyState.svelte';
    import NewPeriodPaymentSheet from '$lib/components/admin/NewPeriodPaymentSheet.svelte';
    import PeriodPaymentDetailSheet from '$lib/components/admin/PeriodPaymentDetailSheet.svelte';
    import { get } from '$lib/api';
    import { resource } from '$lib/load.svelte.js';
    import { dateTime, describeCron, relative } from '$lib/format';

    const list = resource(async () => (await get('admin/period-payments')).data);
    onMount(list.load);

    const sorted = $derived([...(list.data ?? [])].sort((a, b) => (a.nextRun ?? Infinity) - (b.nextRun ?? Infinity)));

    let newOpen = $state(false);
    let detailOpen = $state(false);
    let detailId = $state(null);
</script>

<PageHeader title="Pravidelné platby">
    {#snippet action()}
        <button type="button" class="btn btn-primary" onclick={() => (newOpen = true)}>
            <Plus size={18} strokeWidth={1.5} /> Nová
        </button>
    {/snippet}
</PageHeader>

{#if list.loading && !list.data}
    <ListSkeleton rows={3} />
{:else if list.error && !list.data}
    <ErrorState message={list.error} onretry={list.load} />
{:else if list.data?.length === 0}
    <EmptyState title="Žádné pravidelné platby" text="Třeba předplatné, které se každý měsíc dělí mezi stejné lidi.">
        <button type="button" class="btn btn-primary" onclick={() => (newOpen = true)}>Nová pravidelná platba</button>
    </EmptyState>
{:else if list.data}
    <ul class="card list overflow-hidden" data-testid="period-list">
        {#each sorted as pp (pp.id)}
            <li>
                <button
                    type="button"
                    class="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-raised"
                    onclick={() => {
                        detailId = pp.id;
                        detailOpen = true;
                    }}
                >
                    <div class="min-w-0 flex-1">
                        <p class="truncate font-medium">{pp.title}</p>
                        <p class="mt-0.5 truncate text-[13px] text-text-3">
                            {describeCron(pp.cronExpression) ?? pp.cronExpression}
                        </p>
                    </div>
                    <div class="shrink-0 text-right">
                        <p class="text-[15px]" title={dateTime(pp.nextRun)}>
                            {pp.nextRun ? relative(pp.nextRun) : '–'}
                        </p>
                        <p class="mt-0.5 text-[13px] text-text-3">další</p>
                    </div>
                </button>
            </li>
        {/each}
    </ul>
{/if}

<NewPeriodPaymentSheet bind:open={newOpen} oncreated={list.refresh} />
<PeriodPaymentDetailSheet bind:open={detailOpen} periodId={detailId} onchange={list.refresh} />
