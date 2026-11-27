<script>
    import { page } from '$app/state';
    import LogOut from '@lucide/svelte/icons/log-out';
    import Logo from './Logo.svelte';

    /** @type {{ nav: { href: string, label: string, icon: any, exact?: boolean }[], home: string, children: any }} */
    let { nav, home, children } = $props();

    function active(item) {
        const path = page.url.pathname.replace(/\/$/, '') || '/';
        return item.exact ? path === item.href : path === item.href || path.startsWith(item.href + '/');
    }
</script>

<div class="flex min-h-dvh flex-col">
    <header class="app-header sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
        <div class="mx-auto flex h-14 max-w-3xl items-center gap-6 px-4 md:px-6">
            <a href={home} class="-m-2 rounded-lg p-2" aria-label="platby – přehled"><Logo size={24} /></a>
            <nav class="hidden flex-1 items-center gap-1 md:flex" aria-label="Hlavní navigace">
                {#each nav as item (item.href)}
                    <a
                        href={item.href}
                        class="h-9 rounded-lg px-3 text-sm leading-9 transition-colors duration-150 {active(item)
                            ? 'bg-raised font-medium text-text'
                            : 'text-text-2 hover:bg-raised hover:text-text'}"
                        aria-current={active(item) ? 'page' : undefined}
                    >
                        {item.label}
                    </a>
                {/each}
            </nav>
            <a href="/auth/logout" class="btn btn-ghost btn-sm -mr-2 ml-auto md:mr-0" data-sveltekit-preload-data="off">
                <LogOut size={16} strokeWidth={1.5} />
                Odhlásit
            </a>
        </div>
    </header>

    <main class="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-28 md:px-6 md:pt-10 md:pb-16">
        {@render children()}
    </main>

    <nav
        class="tabbar fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
        aria-label="Hlavní navigace"
    >
        <div class="mx-auto flex max-w-md">
            {#each nav as item (item.href)}
                {@const Icon = item.icon}
                <a
                    href={item.href}
                    class="flex h-14 flex-1 flex-col items-center justify-center gap-1 text-xs transition-colors duration-150 {active(
                        item
                    )
                        ? 'font-medium text-text'
                        : 'text-text-3'}"
                    aria-current={active(item) ? 'page' : undefined}
                >
                    <span
                        class="flex h-6 w-12 items-center justify-center rounded-[12px] transition-colors duration-150 {active(
                            item
                        )
                            ? 'bg-accent text-on-accent'
                            : ''}"
                    >
                        <Icon size={18} strokeWidth={1.5} />
                    </span>
                    {item.label}
                </a>
            {/each}
        </div>
    </nav>

    <footer class="mx-auto hidden w-full max-w-3xl px-6 pb-8 text-[13px] text-text-3 md:block">
        Vytvořil <a href="https://thevelda.eu/" target="_blank" rel="noopener" class="text-text-2 hover:text-text">
            Jakub Velička
        </a>
    </footer>
</div>

<style>
    .app-header {
        padding-top: env(safe-area-inset-top);
    }
    .tabbar {
        padding-bottom: env(safe-area-inset-bottom);
    }
</style>
