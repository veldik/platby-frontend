let id = 0;

export const toasts = $state({ items: [] });

function push(message, kind) {
    const item = { id: ++id, message, kind };
    toasts.items.push(item);
    setTimeout(() => dismiss(item.id), kind === 'error' ? 5000 : 3000);
}

export function dismiss(itemId) {
    const i = toasts.items.findIndex((t) => t.id === itemId);
    if (i !== -1) toasts.items.splice(i, 1);
}

export const toast = {
    success: (message) => push(message, 'success'),
    error: (message) => push(message, 'error'),
};
