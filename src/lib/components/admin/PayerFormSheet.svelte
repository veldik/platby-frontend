<script>
    import Sheet from '../Sheet.svelte';
    import { post, put } from '#lib/api';
    import { toast } from '#lib/toast.svelte.js';

    /** @type {{ open: boolean, payer?: any, onsaved: () => void }} */
    let { open = $bindable(false), payer = null, onsaved } = $props();

    let firstName = $state('');
    let lastName = $state('');
    let email = $state('');
    let busy = $state(false);
    let errors = $state({});

    $effect(() => {
        if (open) {
            firstName = payer?.firstName ?? '';
            lastName = payer?.lastName ?? '';
            email = payer?.email ?? '';
            errors = {};
        }
    });

    const editing = $derived(!!payer);
    const canSubmit = $derived(firstName.trim() && lastName.trim() && email.trim() && !busy);

    async function submit(event) {
        event.preventDefault();
        if (!canSubmit) return;
        busy = true;
        errors = {};
        const body = { firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim() };
        try {
            if (editing) await put(`admin/payers/${payer.id}`, body);
            else await post('admin/payers', body);
            toast.success(editing ? 'Změny uloženy' : 'Platič přidán');
            open = false;
            onsaved?.();
        } catch (e) {
            if (e.status === 422 && e.data?.errors) errors = e.data.errors;
            else toast.error(e.message);
        } finally {
            busy = false;
        }
    }
</script>

<Sheet bind:open title={editing ? 'Upravit platiče' : 'Nový platič'}>
    <form id="payer-form" class="space-y-5" onsubmit={submit}>
        <div>
            <label class="label" for="pf-first">Jméno</label>
            <input
                class="input"
                id="pf-first"
                autocomplete="off"
                autocapitalize="words"
                required
                bind:value={firstName}
            />
            {#if errors.firstName}<p class="hint !text-neg">{errors.firstName[0]}</p>{/if}
        </div>
        <div>
            <label class="label" for="pf-last">Příjmení</label>
            <input
                class="input"
                id="pf-last"
                autocomplete="off"
                autocapitalize="words"
                required
                bind:value={lastName}
            />
            {#if errors.lastName}<p class="hint !text-neg">{errors.lastName[0]}</p>{/if}
        </div>
        <div>
            <label class="label" for="pf-email">E-mail</label>
            <input
                class="input"
                id="pf-email"
                type="email"
                inputmode="email"
                autocapitalize="off"
                spellcheck="false"
                autocomplete="off"
                required
                bind:value={email}
            />
            {#if errors.email}<p class="hint !text-neg">{errors.email[0]}</p>{:else if !editing}<p class="hint">
                    Sem chodí výzvy k platbě. Stejným e-mailem se pak platič přihlásí.
                </p>{/if}
        </div>
    </form>
    {#snippet footer()}
        <button form="payer-form" type="submit" class="btn btn-primary w-full" disabled={!canSubmit}>
            {busy ? 'Ukládám…' : editing ? 'Uložit' : 'Přidat platiče'}
        </button>
    {/snippet}
</Sheet>
