<script>
    let { title, subtitle = '', action } = $props();
</script>

<svelte:head>
    <title>{title} · platby</title>
</svelte:head>

<div class="mb-6 flex items-end justify-between gap-4">
    <div class="min-w-0">
        <h1 class="text-[28px] leading-[34px] font-medium tracking-[-0.01em] text-text">{title}</h1>
        {#if subtitle}<p class="mt-1 text-sm text-text-2">{subtitle}</p>{/if}
    </div>
    {#if action}<div class="shrink-0">{@render action()}</div>{/if}
</div>
