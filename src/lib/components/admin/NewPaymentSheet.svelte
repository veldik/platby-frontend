<script>
    import { untrack } from 'svelte';
    import Sheet from '../Sheet.svelte';
    import PayerSplit from '../PayerSplit.svelte';
    import { get, post } from '#lib/api';
    import { newSplit, splitRows } from '#lib/split';
    import { toast } from '#lib/toast.svelte.js';
    import { plural } from '#lib/format';

    let { open = $bindable(false), oncreated } = $props();

    let title = $state('');
    let description = $state('');
    let split = $state(newSplit());
    let payers = $state([]);
    let loadError = $state('');
    let busy = $state(false);

    const rows = $derived(splitRows(split));
    const canSubmit = $derived(title.trim() !== '' && rows.valid && !busy);

    $effect(() => {
        if (open) untrack(loadPayers);
    });

    async function loadPayers() {
        loadError = '';
        try {
            payers = (await get('admin/payers')).data;
        } catch (e) {
            loadError = e.message;
        }
    }

    function reset() {
        title = '';
        description = '';
        split = newSplit();
    }

    async function submit(event) {
        event.preventDefault();
        if (!canSubmit) return;
        busy = true;
        try {
            await post('admin/payments', {
                title: title.trim(),
                description: description.trim() || null,
                payers: rows.rows,
            });
            toast.success(
                `Platba vytvořena, e-mail dostane ${plural(rows.rows.length, 'platič', 'platiči', 'platičů')}`
            );
            open = false;
            reset();
            oncreated?.();
        } catch (e) {
            toast.error(e.message);
        } finally {
            busy = false;
        }
    }
</script>

<Sheet bind:open title="Nová platba">
    <form id="new-payment" class="space-y-5" onsubmit={submit}>
        <div>
            <label class="label" for="np-title">Název</label>
            <input class="input" id="np-title" placeholder="Kulečník" required bind:value={title} enterkeyhint="next" />
        </div>
        <div>
            <label class="label" for="np-desc">Popis</label>
            <input class="input" id="np-desc" placeholder="Nepovinné" bind:value={description} enterkeyhint="next" />
        </div>
        {#if loadError}
            <p class="text-sm text-neg" role="alert">{loadError}</p>
        {:else}
            <PayerSplit {payers} {split} />
        {/if}
    </form>
    {#snippet footer()}
        <button form="new-payment" type="submit" class="btn btn-primary w-full" disabled={!canSubmit}>
            {busy ? 'Vytvářím…' : 'Vytvořit platbu'}
        </button>
    {/snippet}
</Sheet>
