// Numero WhatsApp del negozio (formato internazionale, senza + o spazi)
const WHATSAPP_NUMBER = "393773024887";

function renderProducts(){
  const grid = document.getElementById('grid');
  grid.innerHTML = '';

  if(!PRODUCTS || !PRODUCTS.length){
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'Presto nuove borsette in vetrina ✦';
    grid.appendChild(empty);
    return;
  }

  PRODUCTS.forEach(item => {
    const card = document.createElement('div');
    card.className = 'card';

    const imgWrap = document.createElement('div');
    imgWrap.className = 'img';
    if(item.photo){
      const img = document.createElement('img');
      img.src = 'images/' + item.photo;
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

    const btn = document.createElement('button');
    btn.textContent = 'Chiedi info';
    btn.addEventListener('click', () => {
      const text = encodeURIComponent(`Ciao! Sono interessata alla borsetta "${item.name}".`);
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank');
    });

    body.appendChild(h3);
    body.appendChild(price);
    body.appendChild(btn);

    card.appendChild(imgWrap);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

document.addEventListener('DOMContentLoaded', renderProducts);
