<script>
    import Sheet from './Sheet.svelte';

    let { open = $bindable(false), title, confirmLabel = 'Smazat', onconfirm, children } = $props();
    let busy = $state(false);

    async function confirm() {
        busy = true;
        try {
            await onconfirm();
            open = false;
        } finally {
            busy = false;
        }
    }
</script>

<Sheet bind:open {title}>
    <div class="text-[15px] text-text-2">{@render children()}</div>
    {#snippet footer()}
        <div class="flex gap-3">
            <button type="button" class="btn btn-secondary flex-1" onclick={() => (open = false)}>Zrušit</button>
            <button type="button" class="btn btn-danger flex-1" disabled={busy} onclick={confirm}>
                {busy ? 'Mažu…' : confirmLabel}
            </button>
        </div>
    {/snippet}
</Sheet>
