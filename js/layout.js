// Barra laterale (PC) / in alto (telefono) e menu a tutto schermo, uguali su tutte le pagine.
(function(){
  const cats = [['all','Vedi tutto'], ...Object.entries(CATEGORIES)];
  const isShop = !!document.getElementById('grid');
  const current = new URLSearchParams(location.search).get('c') || (isShop ? 'all' : '');
  const links = () => cats.map(([k,l]) =>
    `<a href="index.html?c=${k}" data-cat="${k}"${k===current?' class="active"':''}>${l}</a>`).join('');
  const wa = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent('Ciao! Ho una domanda su una borsetta.')}`;
  // Instagram compare solo quando in config.js c'è il profilo vero
  const hasIg = !CONFIG.instagramUrl.includes('tuoaccount');
  document.querySelectorAll('[data-wa]').forEach(a => a.href = `https://wa.me/${CONFIG.whatsappNumber}`);
  document.querySelectorAll('[data-ig]').forEach(a => hasIg ? a.href = CONFIG.instagramUrl : a.closest('span').remove());
  const header = document.querySelector('header');

  header.innerHTML = `
    <button class="burger" aria-label="Apri il menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
    <a class="brand" href="index.html">Rovere &amp; Cielo</a>
    <nav class="cats">${links()}</nav>
    <div class="tools">${isShop ? `<button class="filters-link" id="openFilters">Filtri</button>
    <div class="view"><span>Vista</span><button data-view="2" class="active">2</button><button data-view="3">3</button></div>` : ''}
    <a class="cart-link" href="carrello.html" aria-label="Carrello"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg><b id="cartCount" hidden></b></a></div>`;

  header.insertAdjacentHTML('afterend', `
    <div id="menu" class="menu" inert>
      <nav>${links()}<a href="account.html">Il tuo account</a></nav>
      <div class="menu-foot"><a href="${wa}" target="_blank" rel="noopener">WhatsApp</a>${hasIg ? `<a href="${CONFIG.instagramUrl}" target="_blank" rel="noopener">Instagram</a>` : ''}</div>
    </div>`);

  const burger = header.querySelector('.burger');
  const menu = document.getElementById('menu');
  let timer;
  function setMenu(open){
    document.body.classList.toggle('menu-open', open);
    menu.inert = !open;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    clearTimeout(timer);
    // lo scroll si sblocca a fine animazione, per evitare scatti
    if(open) document.body.style.overflow = 'hidden';
    else timer = setTimeout(() => document.body.style.overflow = '', 250);
  }
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  addEventListener('keydown', e => { if(e.key === 'Escape') setMenu(false); });
  menu.addEventListener('click', e => { if(e.target.closest('a')) setMenu(false); });
})();

// Footer, uguale su tutte le pagine; le categorie arrivano dall'admin.
(function(){
  const list = items => items.map(([u,t]) => `<a href="${u}"${u.startsWith('http')?' target="_blank" rel="noopener"':''}>${t}</a>`).join('');
  const cols = [
    ['Supporto', [['carrello.html','Carrello'],['account.html','Il tuo account'],['contatti.html','Contatti'],['taglie.html','Guida alle misure'],['spedizioni.html','Spedizioni'],['pagamenti.html','Pagamenti'],['resi.html','Resi e rimborsi']]],
    ['Seguici', [...(CONFIG.instagramUrl.includes('tuoaccount') ? [] : [[CONFIG.instagramUrl,'Instagram']]),[`https://wa.me/${CONFIG.whatsappNumber}`,'WhatsApp']]],
    ['Azienda', [['chi-siamo.html','Chi siamo']]],
    ['Politiche', [['privacy.html','Politica sulla privacy'],['termini.html','Condizioni di vendita'],['garanzia.html','Garanzia legale'],['cookie.html','Cookie'],['accessibilita.html','Accessibilità']]]
  ];
  document.body.insertAdjacentHTML('beforeend', `<footer class="site-footer">
    <div class="cols">${cols.map(([h,l]) => `<div><h2>${h}</h2>${list(l)}</div>`).join('')}</div>
    <div class="legal"><span>Italia</span><span>© ${new Date().getFullYear()} Rovere &amp; Cielo. Tutti i diritti riservati</span></div>
  </footer>`);
})();
