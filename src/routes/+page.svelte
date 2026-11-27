<script>
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import AuthLayout from '#lib/components/auth/AuthLayout.svelte';
    import FormMessage from '#lib/components/auth/FormMessage.svelte';
    import { api, setToken } from '#lib/api';
    import { homeFor, redirectIfSignedIn } from '#lib/session';

    let email = $state('');
    let password = $state('');
    let error = $state('');
    let busy = $state(false);

    onMount(redirectIfSignedIn);

    async function submit(event) {
        event.preventDefault();
        error = '';
        busy = true;
        try {
            const res = await api('login', { method: 'POST', body: { email, password }, auth: false });
            setToken(res.token);
            await goto(homeFor(res.user?.role), { replaceState: true });
        } catch (e) {
            error =
                e.status === 401
                    ? 'Nesprávný e-mail nebo heslo.'
                    : e.status === 422
                      ? 'Zadej platný e-mail a heslo.'
                      : e.message;
        } finally {
            busy = false;
        }
    }
</script>

<AuthLayout title="Přihlášení">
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
        <div>
            <div class="mb-2 flex items-baseline justify-between">
                <label class="label mb-0" for="password">Heslo</label>
                <a href="/auth/forgot-password" class="text-sm text-text-2 hover:text-text">Zapomenuté heslo</a>
            </div>
            <input
                class="input"
                id="password"
                type="password"
                autocomplete="current-password"
                required
                bind:value={password}
            />
        </div>
        {#if error}<FormMessage>{error}</FormMessage>{/if}
        <button class="btn btn-primary w-full" type="submit" disabled={busy || !email || !password}>
            {busy ? 'Přihlašuji…' : 'Přihlásit se'}
        </button>
    </form>
    <p class="mt-6 text-sm text-text-2">
        Jsi v seznamu platičů a ještě nemáš heslo?
        <a href="/auth/forgot-password" class="font-medium text-accent-ink underline-offset-4 hover:underline">
            Nastav si ho
        </a>
    </p>
</AuthLayout>
