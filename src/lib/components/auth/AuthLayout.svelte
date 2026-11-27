<script>
    import Logo from '../Logo.svelte';

    let { title, subtitle = '', children } = $props();
</script>

<svelte:head>
    <title>{title} · platby</title>
</svelte:head>

<div class="auth flex min-h-dvh flex-col px-4">
    <div class="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        <Logo size={40} class="mb-10" />
        <h1 class="text-[28px] leading-[34px] font-medium tracking-[-0.01em]">{title}</h1>
        {#if subtitle}<p class="mt-2 text-text-2">{subtitle}</p>{/if}
        <div class="mt-8">
            {@render children()}
        </div>
    </div>
    <footer class="mx-auto w-full max-w-sm pb-6 text-[13px] leading-5 text-text-3">
        Vytvořil <a href="https://thevelda.eu" target="_blank" rel="noopener" class="text-text-2 hover:text-text">
            Jakub Velička
        </a>
        ·
        <a href="https://github.com/veldik/platby" target="_blank" rel="noopener" class="text-text-2 hover:text-text">
            Zdrojový kód
        </a>
    </footer>
</div>

<style>
    .auth {
        padding-top: env(safe-area-inset-top);
        padding-bottom: env(safe-area-inset-bottom);
    }
</style>
