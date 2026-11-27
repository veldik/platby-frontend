<script>
    import { onMount } from 'svelte';
    import AuthLayout from '#lib/components/auth/AuthLayout.svelte';
    import FormMessage from '#lib/components/auth/FormMessage.svelte';
    import { api } from '#lib/api';
    import { redirectIfSignedIn } from '#lib/session';

    let email = $state('');
    let error = $state('');
    let sentTo = $state('');
    let busy = $state(false);

    onMount(redirectIfSignedIn);

    async function submit(event) {
        event.preventDefault();
        error = '';
        busy = true;
        try {
            await api('change-password', { method: 'POST', body: { email }, auth: false });
            sentTo = email;
        } catch (e) {
            error = e.message;
        } finally {
            busy = false;
        }
    }
</script>

<AuthLayout
    title="Nastavení hesla"
    subtitle="Pošleme ti odkaz, přes který si nastavíš nové heslo. Funguje i pro první přihlášení."
>
    {#if sentTo}
        <FormMessage kind="ok">Odkaz jsme poslali na {sentTo}.</FormMessage>
        <a href="/" class="btn btn-secondary mt-5 w-full">Zpět na přihlášení</a>
    {:else}
        <form class="space-y-5" onsubmit={submit} novalidate>
            <div>
                <label class="label" for="email">E-mail</label>
                <input
                    class="input"
                    id="email"
                    type="email"
                    autocomplete="username"
                    inputmode="email"
                    autocapitalize="off"
                    spellcheck="false"
                    required
                    bind:value={email}
                />
            </div>
            {#if error}<FormMessage>{error}</FormMessage>{/if}
            <button class="btn btn-primary w-full" type="submit" disabled={busy || !email}>
                {busy ? 'Odesílám…' : 'Poslat odkaz'}
            </button>
        </form>
        <a href="/" class="btn btn-ghost mt-3 w-full">Zpět na přihlášení</a>
    {/if}
</AuthLayout>
