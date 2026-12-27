// Disegna la vetrina: ogni card porta alla pagina dedicata della borsetta.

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

  PRODUCTS.forEach((item, index) => {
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

document.addEventListener('DOMContentLoaded', renderProducts);
