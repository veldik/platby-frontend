<script>
    import { untrack } from 'svelte';
    import QrCode from '@lucide/svelte/icons/qr-code';
    import Check from '@lucide/svelte/icons/check';
    import Sheet from '../Sheet.svelte';
    import StatusDot from '../StatusDot.svelte';
    import PaymentQR from '../PaymentQR.svelte';
    import ConfirmSheet from '../ConfirmSheet.svelte';
    import { del, get, post } from '#lib/api';
    import { dateTime, money } from '#lib/format';
    import { toast } from '#lib/toast.svelte.js';

    /** @type {{ open: boolean, paymentId: number | null, onchange: () => void }} */
    let { open = $bindable(false), paymentId, onchange } = $props();

    let payment = $state(null);
    let error = $state('');
    let confirming = $state(/** @type {number|null} */ (null));
    let paying = $state(/** @type {number|null} */ (null));
    let confirmTimer;

    let qrOpen = $state(false);
    let qr = $state(null);
    let deleteOpen = $state(false);

    const records = $derived(
        payment ? [...payment.paymentRecords].sort((a, b) => (a.paidAt ? 1 : 0) - (b.paidAt ? 1 : 0)) : []
    );

    $effect(() => {
        if (open && paymentId != null) {
            const id = paymentId;
            untrack(() => load(id));
        }
    });

    async function load(id) {
        error = '';
        if (payment?.id !== id) payment = null;
        try {
            payment = (await get(`admin/payments/${id}`)).data;
        } catch (e) {
            error = e.message;
        }
    }

    async function showQr(recordId) {
        try {
            qr = (await get(`admin/payment-record/${recordId}/qrcode`)).data;
            qrOpen = true;
        } catch (e) {
            toast.error(e.message);
        }
    }

    function askPaid(recordId) {
        confirming = recordId;
        clearTimeout(confirmTimer);
        confirmTimer = setTimeout(() => (confirming = null), 4000);
    }

    async function markPaid(recordId) {
        clearTimeout(confirmTimer);
        paying = recordId;
        try {
            await post(`admin/payment-record/${recordId}/pay`);
            toast.success('Zaznamenáno jako zaplacené');
            await load(paymentId);
            onchange?.();
        } catch (e) {
            toast.error(e.message);
        } finally {
            paying = null;
            confirming = null;
        }
    }

    async function remove() {
        try {
            await del(`admin/payments/${paymentId}`);
            toast.success('Platba smazána');
            open = false;
            onchange?.();
        } catch (e) {
            toast.error(e.message);
            throw e;
        }
    }
</script>

<Sheet bind:open title={payment?.title ?? 'Platba'} description={payment?.description ?? ''}>
    {#if error}
        <p class="text-neg" role="alert">{error}</p>
    {:else if !payment}
        <div class="h-40" aria-busy="true" aria-label="Načítám"></div>
    {:else}
        {@const paid = records.filter((r) => r.paidAt)}
        <div class="text-[15px]">
            <div class="leader py-1.5">
                <span class="text-text-2">Zaplaceno</span>
                <span class="num">{paid.length} z {records.length}</span>
            </div>
            <div class="leader py-1.5">
                <span class="text-text-2">Vybráno</span>
                <span class="num">
                    {money(paid.reduce((a, r) => a + Number(r.amount), 0))} z {money(
                        records.reduce((a, r) => a + Number(r.amount), 0)
                    )}
                </span>
            </div>
        </div>

        <h3 class="mt-6 mb-2 text-sm font-medium text-text-2">Platiči</h3>
        {#if records.length === 0}
            <p class="text-sm text-text-3">Tahle platba nemá žádné platiče</p>
        {:else}
            <ul class="list rounded-xl border border-line">
                {#each records as r (r.id)}
                    <li class="px-3 py-3">
                        <div class="flex items-center gap-3">
                            <div class="min-w-0 flex-1">
                                <p class="truncate">{r.payer.firstName} {r.payer.lastName}</p>
                                <p class="mt-0.5 flex items-center gap-2 text-[13px] text-text-3">
                                    <StatusDot state={r.paidAt ? 'paid' : 'unpaid'} />
                                    {r.paidAt ? `Zaplaceno ${dateTime(r.paidAt)}` : 'Nezaplaceno'}
                                </p>
                            </div>
                            <span class="num shrink-0">{money(r.amount)}</span>
                        </div>
                        {#if !r.paidAt}
                            <div class="mt-3 flex gap-2">
                                <button type="button" class="btn btn-secondary btn-sm" onclick={() => showQr(r.id)}>
                                    <QrCode size={16} strokeWidth={1.5} /> QR kód
                                </button>
                                {#if confirming === r.id}
                                    <button
                                        type="button"
                                        class="btn btn-primary btn-sm"
                                        disabled={paying === r.id}
                                        onclick={() => markPaid(r.id)}
                                    >
                                        <Check size={16} strokeWidth={1.5} />
                                        {paying === r.id ? 'Ukládám…' : 'Potvrdit platbu'}
                                    </button>
                                {:else}
                                    <button
                                        type="button"
                                        class="btn btn-secondary btn-sm"
                                        onclick={() => askPaid(r.id)}
                                    >
                                        <Check size={16} strokeWidth={1.5} /> Zaplaceno
                                    </button>
                                {/if}
                            </div>
                        {/if}
                    </li>
                {/each}
            </ul>
        {/if}
    {/if}
    {#snippet footer()}
        <button
            type="button"
            class="btn btn-danger-ghost w-full"
            disabled={!payment}
            onclick={() => (deleteOpen = true)}
        >
            Smazat platbu
        </button>
    {/snippet}
</Sheet>

<Sheet bind:open={qrOpen} title="QR platba">
    {#if qr}<PaymentQR data={qr} />{/if}
</Sheet>

<ConfirmSheet bind:open={deleteOpen} title="Smazat platbu?" onconfirm={remove}>
    <p>
        Platba <span class="text-text">{payment?.title}</span> zmizí všem platičům a každý dostane e-mail o stornu. Kdo už
        zaplatil, tomu se částka vrátí jako kredit.
    </p>
</ConfirmSheet>
