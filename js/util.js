// Funzioni usate da più pagine.
const eur = n => Number(n).toFixed(2).replace('.', ',') + ' EUR';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const productUrl = p => 'product.html?id=' + slug(p.name);
// "Potrebbe interessarti": fino a 4 borse con foto, le più recenti per prime
const suggestions = exclude => {
  const list = PRODUCTS.filter(p => p.photos?.[0] && !exclude.includes(p)).reverse().slice(0, 4);
  return list.length ? `<h2>Potrebbe interessarti</h2><div>${list.map(p =>
    `<a href="${productUrl(p)}"><img src="images/${esc(p.photos[0])}" alt="" loading="lazy"><span>${esc(p.name)}</span>${p.price ? eur(p.price) : ''}</a>`).join('')}</div>` : '';
};
