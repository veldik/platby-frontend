<script>
    let { size = 28, wordmark = true, class: klass = '' } = $props();
</script>

<span class="inline-flex items-center gap-2 {klass}">
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" class="shrink-0">
        <defs>
            <clipPath id="logo-tile"><rect width="32" height="32" rx="8" /></clipPath>
        </defs>
        <g clip-path="url(#logo-tile)">
            <rect width="32" height="32" fill="#d3fba9" />
            <rect x="0" y="16" width="16" height="16" fill="#e3fba2" />
            <rect x="16" y="16" width="16" height="16" fill="#b6fbb8" />
        </g>
    </svg>
    {#if wordmark}
        <span class="text-[18px] leading-none font-medium tracking-[-0.01em] text-text">platby</span>
    {/if}
</span>
