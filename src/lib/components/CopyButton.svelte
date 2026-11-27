<script>
    import Copy from '@lucide/svelte/icons/copy';
    import Check from '@lucide/svelte/icons/check';

    let { value, label = 'Zkopírovat' } = $props();
    let copied = $state(false);
    let timer;

    async function copy() {
        try {
            await navigator.clipboard.writeText(String(value));
        } catch {
            const ta = document.createElement('textarea');
            ta.value = String(value);
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
        }
        copied = true;
        clearTimeout(timer);
        timer = setTimeout(() => (copied = false), 1600);
    }
</script>

<button
    type="button"
    class="-my-2 -mr-2 inline-flex size-9 items-center justify-center rounded-lg text-text-3 transition-colors duration-150 hover:bg-raised hover:text-text"
    aria-label={copied ? 'Zkopírováno' : label}
    onclick={copy}
>
    {#if copied}<Check size={16} strokeWidth={1.5} class="text-pos" />{:else}<Copy size={16} strokeWidth={1.5} />{/if}
</button>
