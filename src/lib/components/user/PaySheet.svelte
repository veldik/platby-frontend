<script>
    import { untrack } from 'svelte';
    import Sheet from '../Sheet.svelte';
    import PaymentQR from '../PaymentQR.svelte';
    import { get, post } from '$lib/api';
    import { money } from '$lib/format';
    import { toast } from '$lib/toast.svelte.js';

    /** @type {{ open: boolean, record: any, credit: number | null, onpaid: () => void }} */
    let { open = $bindable(false), record, credit, onpaid } = $props();

    let qr = $state(null);
    let error = $state('');
    let paying = $state(false);

    const enough = $derived(credit != null && record && Number(credit) >= Number(record.amount));

    $effect(() => {
        if (open && record) {
            const id = record.id;
            untrack(() => load(id));
        }
    });

    async function load(id) {
        qr = null;
        error = '';
        try {
            qr = (await get(`payer/payment-record/${id}/qrcode`)).data;
        } catch (e) {
            error = e.message;
        }
    }

    async function payByCredit() {
        paying = true;
        try {
            await post(`payer/payment-record/${record.id}/pay`);
            toast.success('Zaplaceno z kreditu');
            open = false;
            onpaid?.();
        } catch (e) {
            toast.error(e.message);
        } finally {
            paying = false;
        }
    }
</script>

<Sheet bind:open title={record?.payment?.title ?? 'Platba'} description={record?.payment?.description ?? ''}>
    {#if record}
        <p class="num mb-5 text-[32px] leading-[38px] font-medium tracking-[-0.01em]" data-testid="pay-amount">
            {money(record.amount)}
        </p>
        {#if error}
            <p class="text-neg" role="alert">{error}</p>
        {:else if !qr}
            <div
                class="mx-auto aspect-square w-full max-w-[248px] rounded-2xl bg-raised"
                aria-busy="true"
                aria-label="Načítám QR kód"
            ></div>
        {:else}
            <PaymentQR data={qr} showAmount={false} />
        {/if}

        <div class="mt-6 rounded-xl bg-raised p-4">
            <div class="leader text-[15px]">
                <span class="text-text-2">Kredit k dispozici</span>
                <span class="num font-medium">{credit == null ? '–' : money(credit)}</span>
            </div>
            <button
                type="button"
                class="btn btn-secondary mt-3 w-full"
                disabled={!enough || paying}
                onclick={payByCredit}
            >
                {paying ? 'Platím…' : 'Zaplatit z kreditu'}
            </button>
            {#if credit != null && !enough}
                <p class="hint">
                    Na zaplacení chybí {money(Number(record.amount) - Number(credit))}. Kredit si můžeš dobít v sekci
                    Kredit.
                </p>
            {/if}
        </div>
    {/if}
</Sheet>
