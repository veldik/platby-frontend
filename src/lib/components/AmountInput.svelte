<script>
    /** Pole pro částku: numerická klávesnice, čárka i tečka, přípona Kč. */
    let {
        value = $bindable(''),
        id,
        placeholder = '0',
        required = false,
        label = undefined,
        class: klass = '',
        ...rest
    } = $props();
</script>

<div class="relative {klass}">
    <input
        {id}
        class="input num pr-10 text-right"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        enterkeyhint="done"
        aria-label={label}
        {placeholder}
        {required}
        bind:value
        {...rest}
    />
    <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-text-3">Kč</span>
</div>
