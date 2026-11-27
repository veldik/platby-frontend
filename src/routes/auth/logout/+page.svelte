<script>
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { clearToken } from '$lib/api';

    onMount(() => {
        clearToken();
        goto('/', { replaceState: true });
    });
</script>

<svelte:head><title>Odhlášení · platby</title></svelte:head>
