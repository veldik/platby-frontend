# platby frontend

Frontend ve Svelte k platebnímu systému.  
Backend je v repozitáři [platby](https://github.com/veldik/platby).

## Nasazení

Frontend běží jako Node aplikace (SvelteKit 3 + `@sveltejs/adapter-node`), potřebuje Node 22.17 nebo novější.
Build: `npm ci && npm run build`, spuštění: `npm start` (`node build`),
server poslouchá na `0.0.0.0` a portu z `PORT` (výchozí `3000`).

### Proměnné prostředí

| proměnná        | hodnota                        | popis                                               |
| --------------- | ------------------------------ | --------------------------------------------------- |
| PUBLIC_API_URL  | https://api.platby.thevelda.eu | adresa API — čte se za běhu, deklarace v `src/env.js` |
| PROTOCOL_HEADER | x-forwarded-proto              | důvěra reverzní proxy (HTTPS)                       |
| HOST_HEADER     | x-forwarded-host               | důvěra reverzní proxy (hostname)                    |

## Vývoj

Nejprve je třeba zkopírovat soubor `.env.example` do `.env` a upravit podle potřeby, což znamená nastavit `PUBLIC_API_URL` na adresu vašeho backendu.

Pro první spuštění vývojového serveru použijte příkaz:

```bash
npm install
npm run dev
```

Tím se spustí vývojový server.

Pro každé další spuštění, pokud se nezměnily závislosti, stačí použít pouze:

```bash
npm run dev
```

## Testy

```bash
npm run check      # svelte-check
npm run test:unit  # vitest – formátování částek, dělení plateb, cron
npm run test:e2e   # Playwright na iPhonu 13 (WebKit), Pixelu 7 a desktopu
```

E2E testy běží proti produkčnímu buildu a místo backendu používají stavový
mock v `e2e/mock-api.js`, jehož odpovědi odpovídají Laravel resourcům
z [platby](https://github.com/veldik/platby). Před prvním spuštěním je třeba
stáhnout prohlížeče: `npx playwright install chromium webkit`.

Screenshoty všech obrazovek (světlý i tmavý režim):
`SCREENS=1 npx playwright test screens`, uloží se do `test-results/screens`.

## Design

Rozhraní je navržené primárně pro telefon: spodní navigace, detaily a
formuláře ve spodních panelech, cíle pro dotyk 44 px a pole se 16px písmem,
aby iOS nezoomoval. Řídí se pravidly
[unslop](https://github.com/heydamir/unslop) (Damir Sokolovsky, CC BY 4.0).
