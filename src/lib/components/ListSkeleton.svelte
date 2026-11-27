<script>
    let { rows = 5 } = $props();
</script>

<div class="card list" aria-busy="true" aria-label="Načítám">
    {#each Array(rows) as _, i (i)}
        <div class="flex h-16 items-center gap-3 px-4">
            <div class="flex-1 space-y-2">
                <div class="h-3 w-2/5 rounded bg-raised"></div>
                <div class="h-2.5 w-1/4 rounded bg-raised"></div>
            </div>
            <div class="h-3 w-16 rounded bg-raised"></div>
        </div>
    {/each}
</div>
