<script>
    import { page } from '$app/state';
    import AuthLayout from '#lib/components/auth/AuthLayout.svelte';
    import FormMessage from '#lib/components/auth/FormMessage.svelte';
    import { api } from '#lib/api';

    let password = $state('');
    let confirmation = $state('');
    let error = $state('');
    let done = $state(false);
    let busy = $state(false);

    const mismatch = $derived(confirmation.length > 0 && password !== confirmation);

    async function submit(event) {
        event.preventDefault();
        if (password !== confirmation) return;
        error = '';
        busy = true;
        try {
            await api('reset-password', {
                method: 'POST',
                auth: false,
                body: { password, password_confirmation: confirmation, token: page.params.token },
            });
            done = true;
        } catch (e) {
            error = e.message;
        } finally {
            busy = false;
        }
    }
</script>

<AuthLayout title="Nové heslo">
    {#if done}
        <FormMessage kind="ok">Heslo je nastavené. Teď se můžeš přihlásit.</FormMessage>
        <a href="/" class="btn btn-primary mt-5 w-full">Přihlásit se</a>
    {:else}
        <form class="space-y-5" onsubmit={submit} novalidate>
            <div>
                <label class="label" for="password">Nové heslo</label>
                <input
                    class="input"
                    id="password"
                    type="password"
                    autocomplete="new-password"
                    required
                    bind:value={password}
                />
            </div>
            <div>
                <label class="label" for="password_confirmation">Heslo znovu</label>
                <input
                    class="input"
                    id="password_confirmation"
                    type="password"
                    autocomplete="new-password"
                    required
                    aria-invalid={mismatch}
                    aria-describedby={mismatch ? 'mismatch' : undefined}
                    bind:value={confirmation}
                />
                {#if mismatch}<p id="mismatch" class="hint !text-neg">Hesla se neshodují</p>{/if}
            </div>
            {#if error}<FormMessage>{error}</FormMessage>{/if}
            <button
                class="btn btn-primary w-full"
                type="submit"
                disabled={busy || !password || password !== confirmation}
            >
                {busy ? 'Ukládám…' : 'Nastavit heslo'}
            </button>
        </form>
    {/if}
</AuthLayout>
