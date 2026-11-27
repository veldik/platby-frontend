<script>
    /** @type {{ state: 'paid' | 'partial' | 'unpaid' | 'empty' }} */
    let { state } = $props();
    const color = {
        paid: 'bg-pos',
        partial: 'bg-warn',
        unpaid: 'bg-neg',
        empty: 'bg-text-3',
    };
</script>

<span class="inline-block size-2 shrink-0 rounded-full {color[state]}" aria-hidden="true"></span>
