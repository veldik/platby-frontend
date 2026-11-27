<script>
    import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
    import Receipt from '@lucide/svelte/icons/receipt';
    import Wallet from '@lucide/svelte/icons/wallet';
    import RoleGate from '#lib/components/RoleGate.svelte';

    let { children } = $props();

    const nav = [
        { href: '/user', label: 'Přehled', icon: LayoutDashboard, exact: true },
        { href: '/user/payments', label: 'Platby', icon: Receipt },
        { href: '/user/credits', label: 'Kredit', icon: Wallet },
    ];
</script>

<RoleGate role="user" {nav} home="/user">{@render children()}</RoleGate>
