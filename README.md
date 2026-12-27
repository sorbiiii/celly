# Rovere & Cielo — Borsette

Sito vetrina per la vendita di borsette, di Celeste Molica.

## Struttura del progetto

```
rovere-e-cielo/
├── index.html          → la vetrina con tutte le borsette
├── product.html         → la pagina di dettaglio di una singola borsetta
├── css/style.css         → i colori e lo stile grafico
├── js/config.js           → il tuo numero WhatsApp e il link Instagram
├── js/products.js         → l'elenco delle borsette (nome, prezzo, descrizione, foto)
├── js/app.js              → disegna la vetrina
├── js/product.js          → disegna la pagina di dettaglio con il carosello foto
├── js/layout.js           → disegna header e footer (uguali su tutte le pagine)
└── images/                 → qui vanno le foto delle borsette
```

## Come aggiungere una borsetta (con più foto)

1. Carica le foto nella cartella `images/` (es. `images/borsa-celeste-1.jpg`, `images/borsa-celeste-2.jpg`).
2. Apri `js/products.js` e aggiungi un blocco così:

```js
{
  name: "Nome della borsetta",
  price: 40,
  description: "Una breve descrizione della borsetta.",
  photos: ["borsa-celeste-1.jpg", "borsa-celeste-2.jpg", "borsa-celeste-3.jpg"]
}
```

Puoi mettere quante foto vuoi: nella pagina della borsetta si potranno scorrere con le frecce o trascinando.

3. Salva e carica le modifiche su GitHub: il sito si aggiorna da solo.

## Come cambiare WhatsApp e Instagram

Apri `js/config.js`:

```js
const CONFIG = {
  whatsappNumber: "393773024887",
  instagramUrl: "https://instagram.com/tuoaccount"
};
```

⚠️ **Ricordati di sostituire `tuoaccount` con il tuo vero username Instagram** — per ora è un segnaposto.

## Il carrello

Nell'header c'è già l'icona del carrello, per ora senza funzione (è un segnaposto per quando vorrai aggiungere un vero carrello/checkout). Se in futuro vuoi che funzioni davvero, fammelo sapere.

## Come pubblicare il sito gratis con GitHub Pages

1. Crea un nuovo repository su GitHub e caricaci tutti questi file.
2. Vai su **Settings → Pages** del repository.
3. In "Source" scegli il branch `main` e la cartella `/ (root)`.
4. Salva: dopo un minuto il sito sarà online su un indirizzo tipo
   `https://tuo-utente.github.io/nome-repository/`.
