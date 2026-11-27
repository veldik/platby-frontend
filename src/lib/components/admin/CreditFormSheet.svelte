<script>
    import Sheet from '../Sheet.svelte';
    import AmountInput from '../AmountInput.svelte';
    import { post } from '#lib/api';
    import { money, parseAmount } from '#lib/format';
    import { toast } from '#lib/toast.svelte.js';

    let { open = $bindable(false), payer, onsaved } = $props();

    // iOS numerická klávesnice nemá mínus, proto přepínač místo záporné částky.
    let direction = $state('deposit');
    let amount = $state('');
    let description = $state('');
    let busy = $state(false);

    $effect(() => {
        if (open) {
            direction = 'deposit';
            amount = '';
            description = '';
        }
    });

    const value = $derived(parseAmount(amount));
    const canSubmit = $derived(value != null && value > 0 && description.trim() !== '' && !busy);

    async function submit(event) {
        event.preventDefault();
        if (!canSubmit) return;
        busy = true;
        const signed = direction === 'deposit' ? value : -value;
        try {
            await post(`admin/payers/${payer.id}/credits`, { description: description.trim(), amount: signed });
            toast.success(direction === 'deposit' ? `Připsáno ${money(value)}` : `Odečteno ${money(value)}`);
            open = false;
            onsaved?.();
        } catch (e) {
            toast.error(e.message);
        } finally {
            busy = false;
        }
    }
</script>

<Sheet bind:open title="Pohyb kreditu" description={payer ? `${payer.firstName} ${payer.lastName}` : ''}>
    <form id="credit-form" class="space-y-5" onsubmit={submit}>
        <div class="grid grid-cols-2 gap-1 rounded-xl bg-raised p-1" role="radiogroup" aria-label="Směr">
            {#each [['deposit', 'Připsat'], ['withdraw', 'Odečíst']] as [key, label] (key)}
                <label
                    class="relative flex h-10 items-center justify-center rounded-[8px] text-[15px] transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)] {direction ===
                    key
                        ? 'bg-surface font-medium text-text shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
                        : 'text-text-2'}"
                >
                    <input type="radio" class="sr-only" name="direction" value={key} bind:group={direction} />
                    {label}
                </label>
            {/each}
        </div>
        <div>
            <label class="label" for="cf-amount">Částka</label>
            <AmountInput id="cf-amount" bind:value={amount} required />
        </div>
        <div>
            <label class="label" for="cf-desc">Popis</label>
            <input
                class="input"
                id="cf-desc"
                placeholder={direction === 'deposit' ? 'Vklad v hotovosti' : 'Vrácení přeplatku'}
                required
                bind:value={description}
            />
        </div>
    </form>
    {#snippet footer()}
        <button form="credit-form" type="submit" class="btn btn-primary w-full" disabled={!canSubmit}>
            {busy ? 'Ukládám…' : direction === 'deposit' ? 'Připsat kredit' : 'Odečíst kredit'}
        </button>
    {/snippet}
</Sheet>
