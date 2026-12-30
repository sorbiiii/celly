// Vetrina: griglia, categorie, filtri (ordine, prezzo, colore) e vista.
const prices = PRODUCTS.map(p => p.price || 0);
const MIN = prices.length ? Math.min(...prices) : 0, MAX = prices.length ? Math.max(...prices) : 0;
const SORTS = [['new','Novità'],['asc','Prezzo crescente'],['desc','Prezzo decrescente']];
let state = { cat: new URLSearchParams(location.search).get('c') || 'all', sort:'new', min:MIN, max:MAX, color:'' };
let draft = { ...state };
const $ = id => document.getElementById(id);

function renderGrid(){
  const items = PRODUCTS.map((p,i) => ({p,i})).filter(({p}) =>
    (state.cat === 'all' || p.category === state.cat) &&
    (p.price || 0) >= state.min && (p.price || 0) <= state.max &&
    (!state.color || p.color === state.color)).reverse();
  if(state.sort !== 'new') items.sort((a,b) => (a.p.price - b.p.price) * (state.sort === 'asc' ? 1 : -1));

  $('grid').innerHTML = items.length ? items.map(({p,i}) => `
    <article class="card">
      <a href="${productUrl(p)}">
        <div class="img">${p.photos?.[0] ? `<img src="images/${p.photos[0]}" alt="${esc(p.name)}" loading="lazy">` : 'Foto in arrivo'}</div>
        <h2>${esc(p.name)}</h2>
        <div>${p.price ? eur(p.price) : ''}</div>
        ${COLORS[p.color] ? `<i class="swatch" style="background:${COLORS[p.color]}" title="${esc(p.color)}"></i>` : ''}
      </a>
      <button class="plus" data-add="${esc(p.name)}">Aggiungi al carrello</button>
    </article>`).join('') : '<p class="empty">Nessuna borsetta con questi filtri. Prova a toglierne uno.</p>';
}

function renderPanel(){
  $('sortList').innerHTML = SORTS.map(([k,l]) => `<button data-sort="${k}" class="${draft.sort===k?'active':''}">${l}</button>`).join('');
  $('colorList').innerHTML = [...new Set(PRODUCTS.map(p => p.color).filter(Boolean))].map(c =>
    `<button data-color="${c}" class="${draft.color===c?'active':''}"><i class="swatch" style="background:${COLORS[c]}"></i>${c}</button>`).join('');
  $('minPrice').value = draft.min; $('maxPrice').value = draft.max;
  $('priceText').textContent = `${eur(draft.min)} - ${eur(draft.max)}`;
}

function countFilters(){
  const n = (state.sort !== 'new') + (state.min > MIN || state.max < MAX) + !!state.color;
  $('openFilters').textContent = n ? `Filtri (${n})` : 'Filtri';
}

function setPanel(open){
  if(open){ draft = { ...state }; renderPanel(); }
  $('filterPanel').classList.toggle('open', open);
  $('filterPanel').inert = !open;
  $('overlay').classList.toggle('open', open);
}

function setCategory(cat){
  state.cat = cat;
  document.querySelectorAll('[data-cat]').forEach(a => a.classList.toggle('active', a.dataset.cat === cat));
  history.replaceState(null, '', '?c=' + cat);
  renderGrid();
}

document.addEventListener('DOMContentLoaded', () => {
  renderGrid();
  ['minPrice','maxPrice'].forEach(id => {
    const el = $(id); el.min = MIN; el.max = MAX;
    el.addEventListener('input', () => {
      const a = +$('minPrice').value, b = +$('maxPrice').value;
      draft.min = Math.min(a,b); draft.max = Math.max(a,b);
      $('priceText').textContent = `${eur(draft.min)} - ${eur(draft.max)}`;
    });
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-cat],[data-sort],[data-color],[data-view],#openFilters,#closeFilters,#applyFilters,#resetFilters,#overlay');
    if(!t) return;
    const d = t.dataset;
    if(d.cat){ e.preventDefault(); setCategory(d.cat); }
    else if(d.sort){ draft.sort = d.sort; renderPanel(); }
    else if(d.color){ draft.color = draft.color === d.color ? '' : d.color; renderPanel(); }
    else if(d.view){
      document.body.classList.toggle('alt-view', d.view === '3');
      document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b === t));
    }
    else if(t.id === 'openFilters') setPanel(true);
    else if(t.id === 'resetFilters'){ draft = { ...draft, sort:'new', min:MIN, max:MAX, color:'' }; renderPanel(); }
    else {
      if(t.id === 'applyFilters'){ state = { ...draft, cat: state.cat }; renderGrid(); countFilters(); }
      setPanel(false);
    }
  });
  addEventListener('keydown', e => { if(e.key === 'Escape') setPanel(false); });
});
