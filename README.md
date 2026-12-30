# Rovere & Cielo — Borsette

Sito vetrina per la vendita di borsette, di Celeste Molica.

## File principali

- `index.html` vetrina, `product.html` scheda borsa, `carrello.html`, `account.html`
- `css/style.css` stile; `js/layout.js` intestazione e footer; `js/util.js` funzioni comuni
- `js/products.js` catalogo (gestito da `admin.html`)

## Come aggiungere o modificare le borse

Apri `admin.html`, entra, modifica articoli, categorie, colori e foto, poi premi **Pubblica**. Ogni borsa deve avere un nome diverso.

## Come cambiare WhatsApp e Instagram

Apri `js/config.js`:

```js
const CONFIG = {
  whatsappNumber: "393773024887",
  instagramUrl: "https://instagram.com/tuoaccount"
};
```

⚠️ **Ricordati di sostituire `tuoaccount` con il tuo vero username Instagram** — per ora è un segnaposto.

## Carrello e accesso

Il carrello (`carrello.html`) resta salvato nel browser e invia l'ordine al numero WhatsApp in `js/config.js`.
Per attivare l'accesso con email e password:

1. Crea un progetto gratuito su supabase.com (scegli una regione europea).
2. In **SQL Editor** incolla ed esegui il contenuto di `supabase.sql`.
3. In **Authentication → Sign In / Providers → Email** disattiva "Confirm email" (oppure configura un tuo SMTP: quello di prova non scrive ai clienti) e imposta la password minima a 8.
4. Copia **Project URL** e **publishable key** in `js/config.js`, poi carica su GitHub.

## Pubblicazione

Il file `_headers` (regole di sicurezza) funziona su Cloudflare, indicato anche nella privacy. GitHub Pages lo ignora.
