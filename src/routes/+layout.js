// Aplikace běží čistě v prohlížeči: token je v cookie čitelné z JS a všechna
// data se tahají z API přímo klientem. Node server jen servíruje soubory a
// předává PUBLIC_API_URL za běhu ($app/env/public, viz src/env.js).
export const ssr = false;
export const prerender = false;
