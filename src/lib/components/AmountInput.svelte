<script>
    import Plus from '@lucide/svelte/icons/plus';
    import { isSum, money, parseSum } from '#lib/format';

    /**
     * Pole pro částku: numerická klávesnice, čárka i tečka, přípona Kč.
     * Umí sčítat ("120+45,50"); po opuštění pole zůstane výsledek.
     */
    let {
        value = $bindable(''),
        id,
        placeholder = '0',
        required = false,
        label = undefined,
        showSum = true,
        class: klass = '',
        ...rest
    } = $props();

    /** @type {HTMLInputElement} */
    let input;
    const sum = $derived(isSum(value) ? parseSum(value) : null);

    // Přes událost input, ať se o změně dozví i rodič, který value nebinduje.
    function replace(text, start, end) {
        input.setRangeText(text, start, end, 'end');
        input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    // Numerická klávesnice na iOS nemá plus, proto tlačítko.
    function addPlus() {
        input.focus();
        replace('+', input.selectionStart, input.selectionEnd);
    }

    function collapse() {
        if (!isSum(input.value)) return;
        const total = parseSum(input.value);
        if (total == null) return;
        const text = Number.isInteger(total) ? String(total) : total.toFixed(2).replace('.', ',');
        replace(text, 0, input.value.length);
    }
</script>

<div class="group relative {klass}">
    <input
        bind:this={input}
        {id}
        class="input num pr-10 text-right group-focus-within:pl-11"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        enterkeyhint="done"
        aria-label={label}
        {placeholder}
        {required}
        bind:value
        onblur={collapse}
        {...rest}
    />
    <!-- mousedown nesmí vzít fokus poli, jinak se schová klávesnice -->
    <button
        type="button"
        tabindex="-1"
        class="absolute inset-y-0 left-0 hidden w-11 items-center justify-center text-accent-ink group-focus-within:flex"
        aria-label="Přičíst další částku"
        onmousedown={(e) => e.preventDefault()}
        onclick={addPlus}
    >
        <Plus size={18} strokeWidth={1.5} />
    </button>
    <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-text-3">Kč</span>
    {#if showSum && sum != null}
        <span class="num absolute right-0 bottom-full mb-2 text-sm text-text-2" aria-live="polite">= {money(sum)}</span>
    {/if}
</div>
