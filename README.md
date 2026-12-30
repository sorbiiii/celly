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

## Come aggiungere una borsetta (con più foto e categoria)

1. Carica le foto nella cartella `images/` (es. `images/borsa-celeste-1.jpg`, `images/borsa-celeste-2.jpg`).
2. Apri `js/products.js` e aggiungi un blocco così:

```js
{
  name: "Nome della borsetta",
  price: 40,
  description: "Una breve descrizione della borsetta.",
  color: "Celeste",          // un nome presente in COLORS
  category: "categoria1",   // categoria1, categoria2 o categoria3
  featured: false,            // true solo sulla borsetta più richiesta (una sola!)
  photos: ["borsa-celeste-1.jpg", "borsa-celeste-2.jpg", "borsa-celeste-3.jpg"]
}
```

Puoi mettere quante foto vuoi: nella pagina della borsetta si potranno scorrere con le frecce o trascinando.

3. Salva e carica le modifiche su GitHub: il sito si aggiorna da solo.

## Come cambiare i nomi delle categorie

In cima a `js/products.js` trovi:

```js
const CATEGORIES = {
  categoria1: "Categoria 1",
  categoria2: "Categoria 2",
  categoria3: "Categoria 3"
};
```

Cambia solo i testi a destra (es. `"Categoria 1"` → `"Borse eleganti"`) — il sito si aggiorna da solo, non serve toccare altro.

## Il menu categorie e i filtri

- Il menu delle categorie ("Vedi tutto" + le 3 categorie) è **sempre visibile**: su telefono è una riga orizzontale scorrevole sotto l'header, su computer è una colonna fissa a sinistra della vetrina.
- Il bottone **FILTRI** nell'header apre il **pannello filtri** a destra, dove puoi scegliere la categoria e l'ordinamento (novità, prezzo crescente, prezzo decrescente) e poi confermare con "VEDI RISULTATI".

## La borsetta "più richiesta"

In apertura del sito compare una sola borsetta in evidenza, con la scritta "La più richiesta". È quella con `featured: true` in `js/products.js`. Per cambiarla, metti `true` su quella che vuoi mostrare e `false` su tutte le altre (deve essercene sempre e solo una a `true`).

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

## Come pubblicare il sito gratis con GitHub Pages

1. Crea un nuovo repository su GitHub e caricaci tutti questi file.
2. Vai su **Settings → Pages** del repository.
3. In "Source" scegli il branch `main` e la cartella `/ (root)`.
4. Salva: dopo un minuto il sito sarà online su un indirizzo tipo
   `https://tuo-utente.github.io/nome-repository/`.
