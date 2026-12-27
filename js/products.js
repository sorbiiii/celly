// Le categorie: per ora si chiamano "Categoria 1/2/3", cambia qui i nomi quando vuoi.
const CATEGORIES = {
  categoria1: "Categoria 1",
  categoria2: "Categoria 2",
  categoria3: "Categoria 3"
};

// Aggiungi qui le tue borsette.
// - category: deve essere una delle chiavi qui sopra (categoria1, categoria2, categoria3)
// - featured: true sulla UNICA borsetta che vuoi mostrare in apertura come "più richiesta"
//   (lasciala false sulle altre)
// - photos: puoi mettere quante foto vuoi, anche nessuna

// Colori del filtro: aggiungi qui quelli nuovi, poi usa lo stesso nome in "color".
const COLORS = { Celeste: "#9fd0ea", Blu: "#3f5f87", Marrone: "#7a5a40" };

const PRODUCTS = [
  {
    name: "Borsa Celeste Mini",
    price: 35,
    description: "Borsa compatta in tessuto celeste, perfetta per l'uso quotidiano.",
    category: "categoria1",
    color: "Celeste",
    featured: true,
    photos: []
  },
  {
    name: "Borsa Jeans Classica",
    price: 42,
    description: "Borsa in denim dal taglio classico, resistente e versatile.",
    category: "categoria2",
    color: "Blu",
    featured: false,
    photos: []
  },
  {
    name: "Borsa Rovere Grande",
    price: 55,
    description: "Borsa capiente color rovere, ideale per ogni occasione.",
    category: "categoria3",
    color: "Marrone",
    featured: false,
    photos: []
  }
];
