<script>
    import Check from '@lucide/svelte/icons/check';
    import Search from '@lucide/svelte/icons/search';
    import AmountInput from './AmountInput.svelte';
    import { isSum, money, parseSum } from '#lib/format';
    import { amountFor, selectedCount, shareOf, splitRows } from '#lib/split';

    /** @type {{ payers: any[], split: ReturnType<typeof import('#lib/split').newSplit> }} */
    let { payers, split } = $props();

    let query = $state('');
    const filtered = $derived(
        query.trim()
            ? payers.filter((p) =>
                  `${p.firstName} ${p.lastName} ${p.email}`
                      .toLocaleLowerCase('cs')
                      .includes(query.trim().toLocaleLowerCase('cs'))
              )
            : payers
    );
    const share = $derived(shareOf(split));
    const summary = $derived(splitRows(split));
    const count = $derived(selectedCount(split));

    function toggle(id) {
        if (split.selected[id]) delete split.selected[id];
        else split.selected[id] = { amount: '', edited: false };
    }

    function setAmount(id, value) {
        split.selected[id] = { amount: value, edited: value.trim() !== '' };
    }
</script>

<div class="space-y-5">
    <div>
        <label class="label" for="split-total">Celková částka</label>
        <AmountInput id="split-total" bind:value={split.total} placeholder="Nepovinné" />
        <label class="relative mt-3 flex min-h-11 items-center gap-3">
            <input type="checkbox" class="peer sr-only" bind:checked={split.includeMe} />
            <span
                class="flex size-5 shrink-0 items-center justify-center rounded-[6px] border border-line-strong text-on-accent transition-colors duration-150 peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]"
            >
                {#if split.includeMe}<Check size={14} strokeWidth={2} />{/if}
            </span>
            <span class="text-[15px]">Platím taky</span>
        </label>
        <p class="hint mt-0">
            {#if share != null}
                Dělí se mezi {count + (split.includeMe ? 1 : 0)}, každý {money(share)}
            {:else}
                Částka se rovnoměrně rozdělí mezi vybrané platiče
            {/if}
        </p>
    </div>

    <fieldset class="min-w-0">
        <div class="mb-2 flex items-baseline justify-between">
            <legend class="label mb-0">Platiči</legend>
            <span class="num text-[13px] text-text-3">Vybráno {count}</span>
        </div>
        {#if payers.length > 6}
            <div class="relative mb-2">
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
        <div class="list rounded-xl border border-line">
            {#each filtered as payer (payer.id)}
                {@const on = !!split.selected[payer.id]}
                {@const amount = amountFor(split, payer.id)}
                {@const sum = isSum(amount) ? parseSum(amount) : null}
                <div class="flex min-h-[52px] items-center gap-3 px-3">
                    <label class="relative flex min-h-[52px] min-w-0 flex-1 items-center gap-3">
                        <input type="checkbox" class="peer sr-only" checked={on} onchange={() => toggle(payer.id)} />
                        <span
                            class="flex size-5 shrink-0 items-center justify-center rounded-[6px] border border-line-strong text-on-accent transition-colors duration-150 peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]"
                        >
                            {#if on}<Check size={14} strokeWidth={2} />{/if}
                        </span>
                        <span class="min-w-0">
                            <span class="block truncate">{payer.firstName} {payer.lastName}</span>
                            {#if sum != null}
                                <span class="num block truncate text-[13px] leading-4 text-text-2" aria-live="polite">
                                    = {money(sum)}
                                </span>
                            {/if}
                        </span>
                    </label>
                    {#if on}
                        <AmountInput
                            class="w-[120px] shrink-0 focus-within:w-[184px]"
                            showSum={false}
                            label="Částka pro {payer.firstName} {payer.lastName}"
                            value={amount}
                            oninput={(e) => setAmount(payer.id, e.currentTarget.value)}
                        />
                    {/if}
                </div>
            {:else}
                <p class="px-3 py-4 text-sm text-text-3">Nikdo neodpovídá hledání</p>
            {/each}
        </div>
        {#if count > 0}
            <div class="leader mt-3 px-1 text-[15px]">
                <span class="text-text-2">Celkem od platičů</span>
                <span class="num font-medium">{money(summary.sum)}</span>
            </div>
        {/if}
    </fieldset>
</div>
