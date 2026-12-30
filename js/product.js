// Disegna la pagina di una singola borsetta, con carosello foto scorribile.

// Il link usa il nome della borsa; i vecchi link con il numero funzionano ancora.
function findProduct(){
  const id = new URLSearchParams(location.search).get('id') || '';
  return PRODUCTS.find(p => slug(p.name) === id) || (/^\d+$/.test(id) ? PRODUCTS[id] : null);
}

function buildCarousel(photos, name){
  const wrap = document.createElement('div');
  wrap.className = 'carousel';

  const track = document.createElement('div');
  track.className = 'track';

  if(!photos || !photos.length){
    const slide = document.createElement('div');
    const ph = document.createElement('span');
    ph.className = 'ph';
    ph.textContent = 'Foto in arrivo';
    slide.appendChild(ph);
    track.appendChild(slide);
    wrap.appendChild(track);
    return wrap;
  }

  photos.forEach(photo => {
    const slide = document.createElement('div');
    const img = document.createElement('img');
    img.src = 'images/' + photo;
    img.alt = name;
    slide.appendChild(img);
    track.appendChild(slide);
  });

  wrap.appendChild(track);

  if(photos.length > 1){
    const prev = document.createElement('button');
    prev.className = 'arrow prev';
    prev.setAttribute('aria-label', 'Foto precedente');
    prev.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>';

    const next = document.createElement('button');
    next.className = 'arrow next';
    next.setAttribute('aria-label', 'Foto successiva');
    next.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>';

    const dots = document.createElement('div');
    dots.className = 'dots';
    const dotEls = photos.map((_, i) => {
      const d = document.createElement('button');
      d.setAttribute('aria-label', `Vai alla foto ${i + 1}`);
      if(i === 0) d.classList.add('active');
      d.addEventListener('click', () => scrollToSlide(i));
      dots.appendChild(d);
      return d;
    });

    function scrollToSlide(i){
      track.scrollTo({ left: track.clientWidth * i, behavior: 'smooth' });
    }

    function currentIndex(){
      return Math.round(track.scrollLeft / track.clientWidth);
    }

    prev.addEventListener('click', () => {
      const i = Math.max(0, currentIndex() - 1);
      scrollToSlide(i);
    });

    next.addEventListener('click', () => {
      const i = Math.min(photos.length - 1, currentIndex() + 1);
      scrollToSlide(i);
    });

    track.addEventListener('scroll', () => {
      const i = currentIndex();
      dotEls.forEach((d, idx) => d.classList.toggle('active', idx === i));
    }, { passive: true });

    wrap.appendChild(prev);
    wrap.appendChild(next);
    wrap.appendChild(dots);
  }

  return wrap;
}

function renderProduct(){
  const container = document.getElementById('product');
  const item = findProduct();

  if(!item){
    container.innerHTML = '<p class="empty">Borsetta non trovata. <a href="index.html">Torna alla vetrina</a>.</p>';
    document.title = 'Rovere & Cielo — Borsetta non trovata';
    return;
  }

  document.title = `Rovere & Cielo — ${item.name}`;

  const carousel = buildCarousel(item.photos, item.name);

  const info = document.createElement('div');
  info.className = 'product-info';

  const h1 = document.createElement('h1');
  h1.textContent = item.name;

  const price = document.createElement('div');
  price.className = 'price';
  price.textContent = item.price ? eur(item.price) : '';

  const desc = document.createElement('p');
  desc.className = 'description';
  desc.textContent = item.description || '';

  const btn = document.createElement('button');
  btn.className = 'ask';
  btn.textContent = 'Chiedi info su WhatsApp';
  btn.addEventListener('click', () => {
    const text = encodeURIComponent(`Ciao! Sono interessata alla borsetta "${item.name}".`);
    window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${text}`, '_blank');
  });

  info.appendChild(h1);
  info.appendChild(price);
  if(item.description) info.appendChild(desc);
  const add = document.createElement('button');
  add.className = 'ask';
  add.dataset.add = item.name;
  add.textContent = 'Aggiungi al carrello';
  btn.className = 'ask secondary';

  info.appendChild(add);
  info.appendChild(btn);

  container.appendChild(carousel);
  container.appendChild(info);
  document.getElementById('suggest').innerHTML = suggestions([item]);
}

document.addEventListener('DOMContentLoaded', renderProduct);
