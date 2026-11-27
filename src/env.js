import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    PUBLIC_API_URL: {
        public: true,
        description: 'Adresa backendu (Laravel API), např. https://api.example.cz/api/. Čte se při startu serveru.',
        // Při buildu nemusí být nastavená, proto prázdný řetězec místo chyby.
        schema: (value) => (value ?? '').trim().replace(/\/+$/, ''),
    },
});
