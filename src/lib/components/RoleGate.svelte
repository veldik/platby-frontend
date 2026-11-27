<script>
    import { onMount } from 'svelte';
    import { requireRole } from '#lib/session';
    import AppShell from './AppShell.svelte';
    import ErrorState from './ErrorState.svelte';
    import Logo from './Logo.svelte';

    let { role, nav, home, children } = $props();
    let status = $state('checking'); // checking | ok | error

    async function check() {
        status = 'checking';
        try {
            status = (await requireRole(role)) ? 'ok' : 'checking';
        } catch {
            status = 'error';
        }
    }

    onMount(check);
</script>

{#if status === 'ok'}
    <AppShell {nav} {home}>{@render children()}</AppShell>
{:else if status === 'error'}
    <div class="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4">
        <Logo size={32} class="mb-6" />
        <ErrorState message="Nepodařilo se spojit se serverem." onretry={check} />
    </div>
{:else}
    <div class="flex min-h-dvh items-center justify-center" aria-busy="true">
        <Logo size={32} wordmark={false} class="opacity-60" />
    </div>
{/if}
