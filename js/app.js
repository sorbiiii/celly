// Vetrina: borsetta più richiesta in apertura, menu categorie sempre visibile
// (orizzontale su mobile, colonna fissa su desktop), pannello filtri a destra.

let activeCategory = 'all';
let pendingCategory = 'all'; // scelta nel pannello filtri, non ancora applicata
let activeSort = 'new';
let pendingSort = 'new';

const SORT_OPTIONS = [
  ['new', 'NEW'],
  ['price_asc', 'PREZZO CRESCENTE'],
  ['price_desc', 'PREZZO DECRESCENTE']
];

function renderFeatured(){
  const section = document.getElementById('featured');
  const item = PRODUCTS.find(p => p.featured);
  if(!item){ section.remove(); return; }

  const index = PRODUCTS.indexOf(item);
  const photo = item.photos && item.photos[0];

  section.className = 'featured';
  section.innerHTML = `
    <div class="featured-inner">
      <div class="featured-img">
        ${photo ? `<img src="images/${photo}" alt="${item.name}">` : `<span class="ph">Foto in arrivo</span>`}
      </div>
      <div class="featured-info">
        <span class="featured-tag">La più richiesta</span>
        <h1>${item.name}</h1>
        <div class="price">${item.price ? `€ ${Number(item.price).toFixed(2)}` : ''}</div>
        <p>${item.description || ''}</p>
        <a class="btn" href="product.html?id=${index}">Scoprila</a>
      </div>
    </div>
  `;
}

/* ---------- Menu categorie: sempre visibile ---------- */

function renderCategoryNav(){
  const nav = document.getElementById('categoryNav');
  const entries = [['all', 'Vedi tutto'], ...Object.entries(CATEGORIES)];

  nav.innerHTML = '';
  entries.forEach(([key, label], i) => {
    const btn = document.createElement('button');
    btn.className = 'category-nav-item' + (activeCategory === key ? ' active' : '');
    btn.innerHTML = `<span class="num">${String(i + 1).padStart(2, '0')}</span> ${label}`;
    btn.addEventListener('click', () => {
      activeCategory = key;
      pendingCategory = key;
      renderCategoryNav();
      renderGrid();
    });
    nav.appendChild(btn);
  });
}

/* ---------- Pannello filtri (destra) ---------- */

function renderPanelCategories(){
  const list = document.getElementById('categoryList');
  const entries = [['all', 'Tutte'], ...Object.entries(CATEGORIES)];

  list.innerHTML = '';
  entries.forEach(([key, label]) => {
    const btn = document.createElement('button');
    btn.className = 'panel-option' + (pendingCategory === key ? ' active' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      pendingCategory = key;
      renderPanelCategories();
    });
    list.appendChild(btn);
  });
}

function renderSortOptions(){
  const list = document.getElementById('sortList');
  list.innerHTML = '';
  SORT_OPTIONS.forEach(([key, label]) => {
    const btn = document.createElement('button');
    btn.className = 'panel-option' + (pendingSort === key ? ' active' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      pendingSort = key;
      renderSortOptions();
    });
    list.appendChild(btn);
  });
}

function openFilterPanel(){
  pendingCategory = activeCategory;
  pendingSort = activeSort;
  renderPanelCategories();
  renderSortOptions();
  document.getElementById('filterPanel').classList.add('open');
  document.getElementById('overlay').classList.add('open');
}

function closeFilterPanel(){
  document.getElementById('filterPanel').classList.remove('open');
  document.getElementById('overlay').classList.remove('open');
}

function applyFilters(){
  activeCategory = pendingCategory;
  activeSort = pendingSort;
  renderCategoryNav();
  renderGrid();
  closeFilterPanel();
}

/* ---------- Griglia borsette ---------- */

function renderGrid(){
  const grid = document.getElementById('grid');
  grid.innerHTML = '';

  let items = PRODUCTS
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => activeCategory === 'all' || item.category === activeCategory);

  if(activeSort === 'price_asc'){
    items.sort((a, b) => (a.item.price || 0) - (b.item.price || 0));
  } else if(activeSort === 'price_desc'){
    items.sort((a, b) => (b.item.price || 0) - (a.item.price || 0));
  }
  // "new" mantiene l'ordine in cui le borsette sono scritte in products.js (le più recenti in fondo),
  // quindi le mostriamo dall'ultima aggiunta alla prima.
  if(activeSort === 'new'){
    items.reverse();
  }

  if(!items.length){
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'Nessuna borsetta in questa categoria, per ora.';
    grid.appendChild(empty);
    return;
  }

  items.forEach(({ item, index }) => {
    const card = document.createElement('a');
    card.className = 'card';
    card.href = `product.html?id=${index}`;

    const imgWrap = document.createElement('div');
    imgWrap.className = 'img';
    const firstPhoto = item.photos && item.photos[0];
    if(firstPhoto){
      const img = document.createElement('img');
      img.src = 'images/' + firstPhoto;
      img.alt = item.name;
      imgWrap.appendChild(img);
    } else {
      const ph = document.createElement('span');
      ph.className = 'ph';
      ph.textContent = 'Foto in arrivo';
      imgWrap.appendChild(ph);
    }

    const body = document.createElement('div');
    body.className = 'body';

    const h3 = document.createElement('h3');
    h3.textContent = item.name;

    const price = document.createElement('div');
    price.className = 'price';
    price.textContent = item.price ? `€ ${Number(item.price).toFixed(2)}` : '';

    body.appendChild(h3);
    body.appendChild(price);

    card.appendChild(imgWrap);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderFeatured();
  renderCategoryNav();
  renderGrid();

  document.getElementById('openFilters').addEventListener('click', openFilterPanel);
  document.getElementById('closeFilters').addEventListener('click', closeFilterPanel);
  document.getElementById('applyFilters').addEventListener('click', applyFilters);
  document.getElementById('overlay').addEventListener('click', closeFilterPanel);
});
