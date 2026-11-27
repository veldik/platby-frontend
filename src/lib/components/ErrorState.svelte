<script>
    let { message = 'Data se nepodařilo načíst.', onretry } = $props();
</script>

<div class="card px-5 py-8 text-center" role="alert">
    <p class="text-text">{message}</p>
    {#if onretry}
        <button type="button" class="btn btn-secondary mt-4" onclick={onretry}>Zkusit znovu</button>
    {/if}
</div>
