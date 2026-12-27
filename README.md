# Rovere & Cielo — Borsette

Sito vetrina per la vendita di borsette, di Celeste Molica.

## Struttura del progetto

```
rovere-e-cielo/
├── index.html          → la pagina del sito
├── css/style.css        → i colori e lo stile grafico
├── js/products.js        → l'elenco delle borsette (nome, prezzo, foto)
├── js/app.js             → disegna la vetrina e il bottone WhatsApp
└── images/                → qui vanno le foto delle borsette
```

## Come aggiungere una borsetta

1. Carica la foto nella cartella `images/` (es. `images/borsa-celeste.jpg`).
2. Apri `js/products.js` e aggiungi un blocco così:

```js
{
  name: "Nome della borsetta",
  price: 40,
  photo: "borsa-celeste.jpg"
}
```

3. Salva, carica le modifiche su GitHub: il sito si aggiorna da solo.

## Come cambiare il numero WhatsApp

Apri `js/app.js` e modifica la prima riga:

```js
const WHATSAPP_NUMBER = "393773024887";
```

## Come pubblicare il sito gratis con GitHub Pages

1. Crea un nuovo repository su GitHub (es. `rovere-e-cielo`) e carica tutti questi file.
2. Vai su **Settings → Pages** del repository.
3. In "Source" scegli il branch `main` e la cartella `/ (root)`.
4. Salva: dopo un minuto il sito sarà online su un indirizzo tipo
   `https://tuo-utente.github.io/rovere-e-cielo/`.

Non serve nessun altro programma o abbonamento: basta modificare i file e ricaricarli su GitHub.
