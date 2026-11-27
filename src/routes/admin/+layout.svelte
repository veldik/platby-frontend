<script>
    import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
    import Receipt from '@lucide/svelte/icons/receipt';
    import Users from '@lucide/svelte/icons/users';
    import Repeat from '@lucide/svelte/icons/repeat';
    import RoleGate from '$lib/components/RoleGate.svelte';

    let { children } = $props();

    const nav = [
        { href: '/admin', label: 'Přehled', icon: LayoutDashboard, exact: true },
        { href: '/admin/payments', label: 'Platby', icon: Receipt },
        { href: '/admin/payers', label: 'Platiči', icon: Users },
        { href: '/admin/period-payments', label: 'Pravidelné', icon: Repeat },
    ];
</script>

<RoleGate role="admin" {nav} home="/admin">{@render children()}</RoleGate>
