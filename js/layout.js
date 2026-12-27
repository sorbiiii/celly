// Barra laterale (PC) / in alto (telefono) e menu a tutto schermo, uguali su tutte le pagine.
(function(){
  const cats = [['all','Vedi tutto'], ...Object.entries(CATEGORIES)];
  const isShop = !!document.getElementById('grid');
  const current = new URLSearchParams(location.search).get('c') || (isShop ? 'all' : '');
  const links = numbered => cats.map(([k,l],i) =>
    `<a href="index.html?c=${k}" data-cat="${k}"${k===current?' class="active"':''}>${numbered?`<span class="num">${String(i+1).padStart(2,'0')}</span>`:''}${l}</a>`).join('');
  const wa = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent('Ciao! Ho una domanda su una borsetta.')}`;
  const header = document.querySelector('header');

  header.innerHTML = `
    <button class="burger" aria-label="Apri il menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
    <a class="brand" href="index.html">Rovere &amp; Cielo</a>
    <nav class="cats">${links(true)}</nav>
    ${isShop ? `<button class="filters-link" id="openFilters">Filtri</button>
    <div class="view"><span>Vista</span><button data-view="2" class="active">2</button><button data-view="3">3</button></div>` : ''}`;

  header.insertAdjacentHTML('afterend', `
    <div id="menu" class="menu" inert>
      <nav>${links(false)}</nav>
      <div class="menu-foot"><a href="${wa}" target="_blank" rel="noopener">WhatsApp</a><a href="${CONFIG.instagramUrl}" target="_blank" rel="noopener">Instagram</a></div>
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
