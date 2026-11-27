<script>
    import Check from '@lucide/svelte/icons/check';
    import CircleAlert from '@lucide/svelte/icons/circle-alert';
    import { toasts, dismiss } from '$lib/toast.svelte.js';
</script>

<div class="toaster" aria-live="polite">
    {#each toasts.items as t (t.id)}
        <button
            type="button"
            class="toast flex w-full items-start gap-2.5 rounded-xl border border-line bg-surface px-4 py-3 text-left text-sm text-text"
            role={t.kind === 'error' ? 'alert' : 'status'}
            onclick={() => dismiss(t.id)}
        >
            <span class="mt-px shrink-0 {t.kind === 'error' ? 'text-neg' : 'text-pos'}">
                {#if t.kind === 'error'}<CircleAlert size={18} strokeWidth={1.5} />{:else}<Check
                        size={18}
                        strokeWidth={1.5}
                    />{/if}
            </span>
            <span class="min-w-0 flex-1">{t.message}</span>
        </button>
    {/each}
</div>

<style>
    .toaster {
        position: fixed;
        top: calc(env(safe-area-inset-top) + 8px);
        left: 16px;
        right: 16px;
        z-index: 100;
        display: flex;
        flex-direction: column;
        gap: 8px;
        pointer-events: none;
        max-width: 420px;
        margin: 0 auto;
    }
    .toast {
        pointer-events: auto;
        box-shadow: 0 8px 24px rgb(0 0 0 / 0.1);
        transition:
            opacity 200ms var(--ease-out),
            transform 200ms var(--ease-out);
    }
    @starting-style {
        .toast {
            opacity: 0;
            transform: translateY(-8px);
        }
    }
</style>
