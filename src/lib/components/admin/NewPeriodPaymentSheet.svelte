<script>
    import { untrack } from 'svelte';
    import Sheet from '../Sheet.svelte';
    import PayerSplit from '../PayerSplit.svelte';
    import { get, post } from '$lib/api';
    import { CRON_PRESETS, describeCron } from '$lib/format';
    import { newSplit, splitRows } from '$lib/split';
    import { toast } from '$lib/toast.svelte.js';

    let { open = $bindable(false), oncreated } = $props();

    let title = $state('');
    let description = $state('');
    let interval = $state(CRON_PRESETS[2].value);
    let customCron = $state('');
    let split = $state(newSplit());
    let payers = $state([]);
    let busy = $state(false);

    const cron = $derived(interval === 'custom' ? customCron.trim() : interval);
    const cronValid = $derived(cron.split(/\s+/).filter(Boolean).length === 5);
    const rows = $derived(splitRows(split));
    const canSubmit = $derived(title.trim() !== '' && cronValid && rows.valid && !busy);

    $effect(() => {
        if (open) untrack(loadPayers);
    });

    async function loadPayers() {
        try {
            payers = (await get('admin/payers')).data;
        } catch (e) {
            toast.error(e.message);
        }
    }

    async function submit(event) {
        event.preventDefault();
        if (!canSubmit) return;
        busy = true;
        try {
            await post('admin/period-payments', {
                title: title.trim(),
                description: description.trim() || null,
                cronExpression: cron,
                periodPayers: rows.rows.map((r) => ({ payerId: r.id, amount: r.amount })),
            });
            toast.success('Pravidelná platba vytvořena');
            open = false;
            title = '';
            description = '';
            interval = CRON_PRESETS[2].value;
            customCron = '';
            split = newSplit();
            oncreated?.();
        } catch (e) {
            toast.error(e.message);
        } finally {
            busy = false;
        }
    }
</script>

<Sheet bind:open title="Nová pravidelná platba">
    <form id="new-period" class="space-y-5" onsubmit={submit}>
        <div>
            <label class="label" for="npp-title">Název</label>
            <input class="input" id="npp-title" placeholder={'Netflix {monthName}'} required bind:value={title} />
            <p class="hint">
                Proměnné se při spuštění nahradí: <code class="font-mono text-[12px]">{'{monthName}'}</code>,
                <code class="font-mono text-[12px]">{'{month}'}</code>,
                <code class="font-mono text-[12px]">{'{year}'}</code>
            </p>
        </div>
        <div>
            <label class="label" for="npp-desc">Popis</label>
            <input class="input" id="npp-desc" placeholder="Nepovinné" bind:value={description} />
        </div>
        <div>
            <label class="label" for="npp-interval">Opakování</label>
            <select class="input" id="npp-interval" bind:value={interval}>
                {#each CRON_PRESETS as p (p.value)}<option value={p.value}>{p.label}</option>{/each}
                <option value="custom">Vlastní cron výraz</option>
            </select>
            {#if interval === 'custom'}
                <input
                    class="input mt-2 font-mono"
                    placeholder="0 10 * * *"
                    aria-label="Cron výraz"
                    autocapitalize="off"
                    spellcheck="false"
                    bind:value={customCron}
                />
                <p class="hint">
                    {#if customCron && !cronValid}Cron má pět částí: minuta hodina den měsíc den v týdnu{:else if describeCron(customCron)}{describeCron(
                            customCron
                        )}{:else}Minuta, hodina, den, měsíc, den v týdnu{/if}
                </p>
            {/if}
        </div>
        <PayerSplit {payers} {split} />
    </form>
    {#snippet footer()}
        <button form="new-period" type="submit" class="btn btn-primary w-full" disabled={!canSubmit}>
            {busy ? 'Vytvářím…' : 'Vytvořit'}
        </button>
    {/snippet}
</Sheet>
