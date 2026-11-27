<script>
    import CopyButton from './CopyButton.svelte';
    import { money } from '#lib/format';

    /** @type {{ data: { qrcode: string, accountNumber?: string, variableSymbol?: string|number, specificSymbol?: string|number, amount?: number|string }, showAmount?: boolean }} */
    let { data, showAmount = true } = $props();
</script>

<div class="flex flex-col items-center">
    <!-- QR kód vždy na bílém podkladu, aby šel naskenovat i v tmavém režimu -->
    <div class="w-full max-w-[248px] rounded-2xl bg-white p-3 ring-1 ring-line">
        <img src={data.qrcode} alt="QR kód pro platbu" class="block aspect-square w-full" />
    </div>
    <p class="mt-3 text-center text-[13px] text-text-3">Naskenuj v aplikaci banky</p>
</div>

<div class="mt-5 text-[15px]">
    {#if showAmount && data.amount != null && Number(data.amount) > 0}
        <div class="leader py-2">
            <span class="text-text-2">Částka</span>
            <span class="num font-medium">{money(data.amount)}</span>
        </div>
    {/if}
    {#if data.accountNumber}
        <div class="leader py-2">
            <span class="text-text-2">Číslo účtu</span>
            <span class="flex items-center gap-1">
                <span class="num font-mono text-sm">{data.accountNumber}</span><CopyButton
                    value={data.accountNumber}
                    label="Zkopírovat číslo účtu"
                />
            </span>
        </div>
    {/if}
    {#if data.variableSymbol}
        <div class="leader py-2">
            <span class="text-text-2">Variabilní symbol</span>
            <span class="flex items-center gap-1">
                <span class="num font-mono text-sm">{data.variableSymbol}</span><CopyButton
                    value={data.variableSymbol}
                    label="Zkopírovat variabilní symbol"
                />
            </span>
        </div>
    {/if}
    {#if data.specificSymbol}
        <div class="leader py-2">
            <span class="text-text-2">Specifický symbol</span>
            <span class="flex items-center gap-1">
                <span class="num font-mono text-sm">{data.specificSymbol}</span><CopyButton
                    value={data.specificSymbol}
                    label="Zkopírovat specifický symbol"
                />
            </span>
        </div>
    {/if}
</div>
