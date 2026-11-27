<script>
    import { onMount } from 'svelte';
    import Plus from '@lucide/svelte/icons/plus';
    import PageHeader from '#lib/components/PageHeader.svelte';
    import ListSkeleton from '#lib/components/ListSkeleton.svelte';
    import ErrorState from '#lib/components/ErrorState.svelte';
    import Sheet from '#lib/components/Sheet.svelte';
    import PaymentQR from '#lib/components/PaymentQR.svelte';
    import AmountInput from '#lib/components/AmountInput.svelte';
    import { get } from '#lib/api';
    import { resource } from '#lib/load.svelte.js';
    import { date, money, parseAmount } from '#lib/format';

    const data = resource(async () => {
        const [credits, me] = await Promise.all([get('payer/credits'), get('payer')]);
        return { credits: credits.data, balance: me.data.creditSum };
    });
    onMount(data.load);

    let topUpOpen = $state(false);
    let topUpAmount = $state('');
    let qr = $state(null);
    let qrError = $state('');
    let qrTimer;

    // QR kód se přegeneruje s částkou, ať ji banka předvyplní.
    async function loadQr(amount) {
        qrError = '';
        try {
            qr = (await get('payer/add-credits', amount ? { amount } : undefined)).data;
        } catch (e) {
            qrError = e.message;
        }
    }

    function openTopUp() {
        topUpAmount = '';
        qr = null;
        topUpOpen = true;
        loadQr(null);
    }

    function onAmount() {
        clearTimeout(qrTimer);
        const value = parseAmount(topUpAmount);
        qrTimer = setTimeout(() => loadQr(value != null && value > 0 ? value : null), 400);
    }
</script>

<PageHeader title="Kredit">
    {#snippet action()}
        <button type="button" class="btn btn-primary" onclick={openTopUp}>
            <Plus size={18} strokeWidth={1.5} /> Dobít
        </button>
    {/snippet}
</PageHeader>

{#if data.loading && !data.data}
    <ListSkeleton rows={4} />
{:else if data.error && !data.data}
    <ErrorState message={data.error} onretry={data.load} />
{:else if data.data}
    <section class="card mb-8 p-5">
        <p class="text-sm text-text-2">Zůstatek</p>
        <p
            class="num mt-1 text-[32px] leading-[38px] font-medium tracking-[-0.01em] {data.data.balance < 0
                ? 'text-neg'
                : ''}"
            data-testid="balance"
        >
            {money(data.data.balance)}
        </p>
        <p class="mt-1 text-sm text-text-3">Kreditem zaplatíš platbu jedním klepnutím</p>
    </section>

    <h2 class="mb-2 px-1 text-sm font-medium text-text-2">Pohyby</h2>
    {#if data.data.credits.length === 0}
        <div class="card px-5 py-8 text-center text-sm text-text-3">Zatím žádné pohyby</div>
    {:else}
        <ul class="card list" data-testid="credit-list">
            {#each data.data.credits as c (c.id)}
                <li class="flex min-h-16 items-center gap-3 px-4 py-3">
                    <div class="min-w-0 flex-1">
                        <p class="truncate">{c.description}</p>
                        {#if c.createdAt}<p class="mt-0.5 text-[13px] text-text-3">{date(c.createdAt)}</p>{/if}
                    </div>
                    <span class="num shrink-0 {Number(c.amount) < 0 ? 'text-text-2' : 'text-accent-ink'}">
                        {Number(c.amount) > 0 ? '+' : ''}{money(c.amount)}
                    </span>
                </li>
            {/each}
        </ul>
    {/if}
{/if}

<Sheet
    bind:open={topUpOpen}
    title="Dobít kredit"
    description="Pošli libovolnou částku na účet, kredit se připíše po spárování platby"
>
    <div class="mb-5">
        <label class="label" for="topup-amount">Částka</label>
        <AmountInput id="topup-amount" bind:value={topUpAmount} placeholder="Nepovinné" oninput={onAmount} />
    </div>
    {#if qrError}
        <p class="text-neg" role="alert">{qrError}</p>
    {:else if qr}
        <PaymentQR data={qr} />
    {:else}
        <div
            class="mx-auto aspect-square w-full max-w-[248px] rounded-2xl bg-raised"
            aria-busy="true"
            aria-label="Načítám QR kód"
        ></div>
    {/if}
</Sheet>
