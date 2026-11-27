<script>
    let { title, text = '', children } = $props();
</script>

<div class="card px-5 py-10 text-center">
    <p class="font-medium text-text">{title}</p>
    {#if text}<p class="mx-auto mt-1 max-w-xs text-sm text-text-2">{text}</p>{/if}
    {#if children}<div class="mt-4">{@render children()}</div>{/if}
</div>
