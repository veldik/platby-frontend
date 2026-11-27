<script>
    import X from '@lucide/svelte/icons/x';

    /**
     * Spodní panel na telefonu, dialog uprostřed na větší obrazovce.
     * Postavené na <dialog>, takže fokus, Esc i vrstvení řeší prohlížeč.
     */
    let { open = $bindable(false), title, description = '', children, footer, onclose = () => {} } = $props();

    let dialog = $state();
    // Obsah zůstává vykreslený i během zavírací animace.
    let mounted = $state(false);
    let unmountTimer;
    const titleId = `sheet-${Math.random().toString(36).slice(2, 8)}`;

    $effect(() => {
        if (!dialog) return;
        if (open) {
            clearTimeout(unmountTimer);
            mounted = true;
            if (!dialog.open) dialog.showModal();
        } else if (dialog.open) {
            dialog.close();
        }
    });

    function handleClose() {
        if (open) open = false;
        unmountTimer = setTimeout(() => (mounted = false), 350);
        onclose();
    }

    function onBackdrop(event) {
        // Klik mimo obsah trefí samotný <dialog> (backdrop).
        if (event.target === dialog) open = false;
    }
</script>

<dialog
    bind:this={dialog}
    class="sheet"
    aria-labelledby={titleId}
    onclose={handleClose}
    oncancel={(e) => {
        e.preventDefault();
        open = false;
    }}
    onclick={onBackdrop}
>
    {#if mounted}
        <div class="flex min-h-0 flex-1 flex-col">
            <header class="flex items-start gap-3 px-5 pt-5 pb-3 md:px-6 md:pt-6">
                <div class="min-w-0 flex-1 pt-[9px]">
                    <h2 id={titleId} class="text-[19px] leading-[26px] font-medium text-text">{title}</h2>
                    {#if description}
                        <p class="mt-1 text-sm text-text-2">{description}</p>
                    {/if}
                </div>
                <button
                    type="button"
                    class="icon-btn -mr-2 shrink-0"
                    aria-label="Zavřít"
                    onclick={() => (open = false)}
                >
                    <X size={18} strokeWidth={1.5} />
                </button>
            </header>
            <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 md:px-6 md:pb-6">
                {@render children?.()}
            </div>
            {#if footer}
                <footer class="sheet-footer border-t border-line px-5 pt-3 md:px-6">
                    {@render footer()}
                </footer>
            {/if}
        </div>
    {/if}
</dialog>

<style>
    .sheet {
        position: fixed;
        inset: auto 0 0 0;
        margin: 0;
        width: 100%;
        max-width: 100%;
        max-height: calc(100dvh - 48px);
        padding: 0 0 env(safe-area-inset-bottom);
        border: 0;
        border-radius: 20px 20px 0 0;
        background: var(--surface);
        color: var(--text);
        box-shadow: var(--shadow-float);
        outline: none;
        transform: translateY(0);
        opacity: 1;
        transition:
            transform 320ms var(--ease-out),
            opacity 200ms var(--ease-out),
            overlay 320ms allow-discrete,
            display 320ms allow-discrete;
    }
    .sheet[open] {
        display: flex;
        flex-direction: column;
    }
    .sheet:not([open]) {
        transform: translateY(100%);
    }
    @starting-style {
        .sheet[open] {
            transform: translateY(100%);
        }
    }
    .sheet::backdrop {
        background: var(--scrim);
        opacity: 1;
        transition:
            opacity 240ms var(--ease-out),
            overlay 320ms allow-discrete,
            display 320ms allow-discrete;
    }
    .sheet:not([open])::backdrop {
        opacity: 0;
    }
    @starting-style {
        .sheet[open]::backdrop {
            opacity: 0;
        }
    }
    .sheet-footer {
        padding-bottom: 12px;
    }

    @media (min-width: 768px) {
        .sheet {
            inset: 0;
            margin: auto;
            width: calc(100% - 48px);
            max-width: 440px;
            height: fit-content;
            max-height: calc(100dvh - 96px);
            padding: 0;
            border-radius: 16px;
            border: 1px solid var(--line);
        }
        .sheet:not([open]) {
            transform: translateY(8px);
            opacity: 0;
        }
        @starting-style {
            .sheet[open] {
                transform: translateY(8px);
                opacity: 0;
            }
        }
        .sheet-footer {
            padding-bottom: 16px;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .sheet,
        .sheet::backdrop {
            transition: none;
        }
    }
</style>
