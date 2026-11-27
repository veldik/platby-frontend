<script>
    import { untrack } from 'svelte';
    import UserPlus from '@lucide/svelte/icons/user-plus';
    import X from '@lucide/svelte/icons/x';
    import Sheet from '../Sheet.svelte';
    import AmountInput from '../AmountInput.svelte';
    import ConfirmSheet from '../ConfirmSheet.svelte';
    import { del, get, post } from '$lib/api';
    import { dateTime, describeCron, money, parseAmount } from '$lib/format';
    import { toast } from '$lib/toast.svelte.js';

    let { open = $bindable(false), periodId, onchange } = $props();

    let pp = $state(null);
    let error = $state('');
    let removing = $state(/** @type {number|null} */ (null));
    let removeTimer;

    let addOpen = $state(false);
    let allPayers = $state([]);
    let addPayerId = $state('');
    let addAmount = $state('');
    let adding = $state(false);
    let deleteOpen = $state(false);

    const available = $derived(allPayers.filter((p) => !pp?.periodPayers.some((x) => x.payer.id === p.id)));
    const addValue = $derived(parseAmount(addAmount));

    $effect(() => {
        if (open && periodId != null) {
            const id = periodId;
            untrack(() => load(id));
        }
    });

    async function load(id) {
        error = '';
        if (pp?.id !== id) pp = null;
        try {
            pp = (await get(`admin/period-payments/${id}`)).data;
        } catch (e) {
            error = e.message;
        }
    }

    function askRemove(id) {
        removing = id;
        clearTimeout(removeTimer);
        removeTimer = setTimeout(() => (removing = null), 4000);
    }

    async function removePayer(id) {
        clearTimeout(removeTimer);
        try {
            await del(`admin/period-payment-payer/${id}`);
            toast.success('Platič odebrán');
            await load(periodId);
        } catch (e) {
            toast.error(e.message);
        } finally {
            removing = null;
        }
    }

    async function openAdd() {
        addPayerId = '';
        addAmount = '';
        addOpen = true;
        try {
            allPayers = (await get('admin/payers')).data;
        } catch (e) {
            toast.error(e.message);
        }
    }

    async function addPayer(event) {
        event.preventDefault();
        if (!addPayerId || addValue == null || addValue <= 0) return;
        adding = true;
        try {
            await post(`admin/period-payment/${periodId}/add-payer`, { payerId: Number(addPayerId), amount: addValue });
            toast.success('Platič přidán');
            addOpen = false;
            await load(periodId);
        } catch (e) {
            toast.error(e.message);
        } finally {
            adding = false;
        }
    }

    async function remove() {
        try {
            await del(`admin/period-payments/${periodId}`);
            toast.success('Pravidelná platba smazána');
            open = false;
            onchange?.();
        } catch (e) {
            toast.error(e.message);
            throw e;
        }
    }
</script>

<Sheet bind:open title={pp?.title ?? 'Pravidelná platba'} description={pp?.description ?? ''}>
    {#if error}
        <p class="text-neg" role="alert">{error}</p>
    {:else if !pp}
        <div class="h-40" aria-busy="true" aria-label="Načítám"></div>
    {:else}
        <div class="text-[15px]">
            {#if pp.displayTitle && pp.displayTitle !== pp.title}
                <div class="leader py-1.5">
                    <span class="text-text-2">Platičům se ukáže</span>
                    <span class="truncate">{pp.displayTitle}</span>
                </div>
            {/if}
            <div class="leader py-1.5">
                <span class="text-text-2">Opakování</span>
                <span>{describeCron(pp.cronExpression) ?? pp.cronExpression}</span>
            </div>
            <div class="leader py-1.5">
                <span class="text-text-2">Cron</span>
                <span class="font-mono text-sm">{pp.cronExpression}</span>
            </div>
            <div class="leader py-1.5">
                <span class="text-text-2">Příště</span>
                <span class="num">{pp.nextRun ? dateTime(pp.nextRun) : 'Nikdy'}</span>
            </div>
            <div class="leader py-1.5">
                <span class="text-text-2">Naposledy</span>
                <span class="num {pp.lastRun ? '' : 'text-text-3'}">
                    {pp.lastRun ? dateTime(pp.lastRun) : 'Ještě neproběhla'}
                </span>
            </div>
        </div>

        <div class="mt-6 mb-2 flex items-baseline justify-between">
            <h3 class="text-sm font-medium text-text-2">Platiči</h3>
            <span class="num text-[13px] text-text-3">
                {money(pp.periodPayers.reduce((a, x) => a + Number(x.amount), 0))} celkem
            </span>
        </div>
        {#if pp.periodPayers.length === 0}
            <p class="text-sm text-text-3">Zatím nikdo, platba se nikomu nevytvoří</p>
        {:else}
            <ul class="list rounded-xl border border-line">
                {#each pp.periodPayers as x (x.id)}
                    <li class="flex min-h-[52px] items-center gap-3 pr-1 pl-3">
                        <span class="min-w-0 flex-1 truncate">{x.payer.firstName} {x.payer.lastName}</span>
                        <span class="num shrink-0">{money(x.amount)}</span>
                        {#if removing === x.id}
                            <button
                                type="button"
                                class="btn btn-sm btn-danger-ghost shrink-0"
                                onclick={() => removePayer(x.id)}
                            >
                                Odebrat
                            </button>
                        {:else}
                            <button
                                type="button"
                                class="icon-btn shrink-0"
                                aria-label="Odebrat {x.payer.firstName} {x.payer.lastName}"
                                onclick={() => askRemove(x.id)}
                            >
                                <X size={16} strokeWidth={1.5} />
                            </button>
                        {/if}
                    </li>
                {/each}
            </ul>
        {/if}
        <button type="button" class="btn btn-secondary mt-3 w-full" onclick={openAdd}>
            <UserPlus size={16} strokeWidth={1.5} /> Přidat platiče
        </button>
    {/if}
    {#snippet footer()}
        <button type="button" class="btn btn-danger-ghost w-full" disabled={!pp} onclick={() => (deleteOpen = true)}>
            Smazat pravidelnou platbu
        </button>
    {/snippet}
</Sheet>

<Sheet bind:open={addOpen} title="Přidat platiče" description={pp?.title ?? ''}>
    <form id="add-period-payer" class="space-y-5" onsubmit={addPayer}>
        <div>
            <label class="label" for="app-payer">Platič</label>
            <select class="input" id="app-payer" bind:value={addPayerId} required>
                <option value="" disabled>Vyber platiče</option>
                {#each available as p (p.id)}<option value={String(p.id)}>{p.firstName} {p.lastName}</option>{/each}
            </select>
            {#if allPayers.length > 0 && available.length === 0}<p class="hint">Všichni platiči už jsou přidaní</p>{/if}
        </div>
        <div>
            <label class="label" for="app-amount">Částka</label>
            <AmountInput id="app-amount" bind:value={addAmount} required />
        </div>
    </form>
    {#snippet footer()}
        <button
            form="add-period-payer"
            type="submit"
            class="btn btn-primary w-full"
            disabled={adding || !addPayerId || addValue == null || addValue <= 0}
        >
            {adding ? 'Přidávám…' : 'Přidat'}
        </button>
    {/snippet}
</Sheet>

<ConfirmSheet bind:open={deleteOpen} title="Smazat pravidelnou platbu?" onconfirm={remove}>
    <p>Další platby z <span class="text-text">{pp?.title}</span> se už nevytvoří. Už vytvořené platby zůstanou.</p>
</ConfirmSheet>
