<script>
    let { kind = 'error', children } = $props();
</script>

<p
    class="rounded-[10px] px-3 py-2.5 text-sm {kind === 'error' ? 'bg-neg-soft text-neg' : 'bg-raised text-text'}"
    role={kind === 'error' ? 'alert' : 'status'}
>
    {@render children()}
</p>
