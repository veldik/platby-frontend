<script>
    import { untrack } from 'svelte';
    import Pencil from '@lucide/svelte/icons/pencil';
    import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up';
    import Sheet from '../Sheet.svelte';
    import CopyButton from '../CopyButton.svelte';
    import ConfirmSheet from '../ConfirmSheet.svelte';
    import PayerFormSheet from './PayerFormSheet.svelte';
    import CreditFormSheet from './CreditFormSheet.svelte';
    import { del, get } from '$lib/api';
    import { date, money } from '$lib/format';
    import { toast } from '$lib/toast.svelte.js';

    /** @type {{ open: boolean, payer: any, onchange: () => void }} */
    let { open = $bindable(false), payer, onchange } = $props();

    let credits = $state(null);
    let creditsError = $state('');
    let editOpen = $state(false);
    let creditOpen = $state(false);
    let deleteOpen = $state(false);

    $effect(() => {
        if (open && payer) {
            const id = payer.id;
            untrack(() => loadCredits(id));
        }
    });

    async function loadCredits(id) {
        creditsError = '';
        credits = null;
        try {
            credits = (await get(`admin/payers/${id}/credits`)).data;
        } catch (e) {
            creditsError = e.message;
        }
    }

    async function afterCredit() {
        await loadCredits(payer.id);
        onchange?.();
    }

    async function remove() {
        try {
            await del(`admin/payers/${payer.id}`);
            toast.success('Platič smazán');
            open = false;
            onchange?.();
        } catch (e) {
            toast.error(e.message);
            throw e;
        }
    }
</script>

<Sheet bind:open title={payer ? `${payer.firstName} ${payer.lastName}` : ''}>
    {#if payer}
        <div class="-mt-1 flex items-center gap-1 text-sm text-text-2">
            <span class="truncate">{payer.email}</span>
            <CopyButton value={payer.email} label="Zkopírovat e-mail" />
        </div>

        <div class="mt-4 text-[15px]">
            <div class="leader py-1.5">
                <span class="text-text-2">Zaplaceno</span>
                <span class="num">{money(payer.status?.paid.amount)}</span>
            </div>
            <div class="leader py-1.5">
                <span class="text-text-2">Nezaplaceno</span>
                <span class="num {payer.status?.unpaid.amount > 0 ? 'text-neg' : ''}">
                    {money(payer.status?.unpaid.amount)}
                </span>
            </div>
            <div class="leader py-1.5">
                <span class="text-text-2">Kredit</span>
                <span class="num font-medium">{money(payer.creditSum)}</span>
            </div>
        </div>

        <div class="mt-5 grid grid-cols-2 gap-2">
            <button type="button" class="btn btn-secondary" onclick={() => (creditOpen = true)}>
                <ArrowDownUp size={16} strokeWidth={1.5} /> Kredit
            </button>
            <button type="button" class="btn btn-secondary" onclick={() => (editOpen = true)}>
                <Pencil size={16} strokeWidth={1.5} /> Upravit
            </button>
        </div>

        <h3 class="mt-6 mb-2 text-sm font-medium text-text-2">Pohyby kreditu</h3>
        {#if creditsError}
            <p class="text-sm text-neg" role="alert">{creditsError}</p>
        {:else if credits === null}
            <div class="h-24" aria-busy="true" aria-label="Načítám"></div>
        {:else if credits.length === 0}
            <p class="text-sm text-text-3">Zatím žádné pohyby</p>
        {:else}
            <ul class="list rounded-xl border border-line" data-testid="credit-list">
                {#each credits as c (c.id)}
                    <li class="flex min-h-14 items-center gap-3 px-3 py-2.5">
                        <div class="min-w-0 flex-1">
                            <p class="truncate">{c.description}</p>
                            {#if c.createdAt}<p class="mt-0.5 text-[13px] text-text-3">{date(c.createdAt)}</p>{/if}
                        </div>
                        <span class="num shrink-0 {Number(c.amount) < 0 ? 'text-text-2' : 'text-accent-ink'}">
                            {Number(c.amount) > 0 ? '+' : ''}{money(c.amount)}
                        </span>
                    </li>
                {/each}
            </ul>
        {/if}
    {/if}
    {#snippet footer()}
        <button type="button" class="btn btn-danger-ghost w-full" onclick={() => (deleteOpen = true)}>
            Smazat platiče
        </button>
    {/snippet}
</Sheet>

<PayerFormSheet bind:open={editOpen} {payer} onsaved={onchange} />
<CreditFormSheet bind:open={creditOpen} {payer} onsaved={afterCredit} />
<ConfirmSheet bind:open={deleteOpen} title="Smazat platiče?" onconfirm={remove}>
    <p>
        Smažou se i všechny platební záznamy, kredity a pravidelné platby, ve kterých je
        <span class="text-text">{payer?.firstName} {payer?.lastName}</span>. Nejde to vrátit.
    </p>
</ConfirmSheet>
