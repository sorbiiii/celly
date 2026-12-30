// Admin: il token GitHub resta solo su questo dispositivo, cifrato con la tua password.
const $ = id => document.getElementById(id);
const KEY = 'rc-admin', FILE = 'js/products.js', previews = {};
let repo, token, data, sha, dirty = false, openItem = null;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const b64 = bytes => { let s = ''; new Uint8Array(bytes).forEach(b => s += String.fromCharCode(b)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s.replace(/\s/g,'')), c => c.charCodeAt(0));
const say = t => { $('msg').textContent = t; $('status').textContent = t; };
const changed = () => { dirty = true; $('status').textContent = 'Modifiche non pubblicate'; };

async function keyFrom(pass, salt){
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:300000, hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
async function api(path, body){
  const r = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
    method: body ? 'PUT' : 'GET', cache:'no-store',
    headers:{ Authorization:'Bearer ' + token, Accept:'application/vnd.github+json' },
    body: body && JSON.stringify(body)
  });
  if(!r.ok) throw new Error(`GitHub ha risposto ${r.status}. Controlla repository, token e permessi.`);
  return r.json();
}
async function enter(){
  const f = await api(FILE);
  const text = new TextDecoder().decode(unb64(f.content));
  const json = text.match(/const DATA = (\{[\s\S]*\});\s*const \{/);
  if(!json) throw new Error('Carica prima su GitHub il nuovo js/products.js.');
  data = JSON.parse(json[1]); sha = f.sha;
  $('setup').hidden = $('login').hidden = true; $('panel').hidden = false; say('');
  render();
}
function render(){
  const cats = Object.entries(data.CATEGORIES), filter = $('filter').value;
  $('cats').innerHTML = cats.map(([k,l]) => `<div class="row"><input data-rename="${esc(k)}" value="${esc(l)}" aria-label="Nome categoria"><button data-delcat="${esc(k)}">Elimina</button></div>`).join('');
  const opts = (list, sel) => list.map(([v,l]) => `<option value="${esc(v)}"${v===sel?' selected':''}>${esc(l)}</option>`).join('');
  $('filter').innerHTML = opts([['','Tutte le categorie'], ...cats], filter);
  $('items').innerHTML = data.PRODUCTS.map((p,i) => filter && p.category !== filter ? '' : `
    <details data-i="${i}"${p===openItem?' open':''}><summary>${esc(p.name || 'Senza nome')}</summary><div>
      <label>Nome<input data-f="name" value="${esc(p.name)}"></label>
      <label>Prezzo in euro<input data-f="price" type="number" min="0" step="0.01" value="${p.price}"></label>
      <label>Categoria<select data-f="category">${opts(cats, p.category)}</select></label>
      <label>Colore<select data-f="color">${opts([['','Nessuno'], ...Object.keys(data.COLORS).map(c => [c,c])], p.color)}</select></label>
      <label>Descrizione<textarea data-f="description" rows="3">${esc(p.description)}</textarea></label>
      <div class="thumbs">${p.photos.map((n,j) => `<div><img src="${previews[n] || 'images/' + encodeURIComponent(n)}" alt=""><br><button data-delphoto="${j}">Togli</button></div>`).join('')}</div>
      <label>Aggiungi foto<input type="file" accept="image/*" multiple data-upload></label>
      <button data-delitem>Elimina articolo</button>
    </div></details>`).join('') || '<p>Nessun articolo qui.</p>';
}
async function upload(file, p){
  const img = await createImageBitmap(file);
  const s = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height);
  const url = c.toDataURL('image/jpeg', .85), name = `foto-${Date.now()}.jpg`;
  await api('images/' + name, { message:'Nuova foto', content:url.split(',')[1] });
  previews[name] = url; p.photos.push(name); changed();
}
const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'');

$('setup').onsubmit = async e => {
  e.preventDefault(); say('Controllo…');
  try{
    repo = $('repo').value.trim(); token = $('token').value.trim();
    await enter();
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const enc = await crypto.subtle.encrypt({name:'AES-GCM', iv}, await keyFrom($('newPass').value, salt), new TextEncoder().encode(token));
    localStorage.setItem(KEY, JSON.stringify({ repo, salt:b64(salt), iv:b64(iv), enc:b64(enc) }));
    e.target.reset();
  }catch(err){ say(err.message); }
};
$('login').onsubmit = async e => {
  e.preventDefault(); say('Controllo…');
  const s = JSON.parse(localStorage.getItem(KEY));
  try{
    const dec = await crypto.subtle.decrypt({name:'AES-GCM', iv:unb64(s.iv)}, await keyFrom($('pass').value, unb64(s.salt)), unb64(s.enc));
    repo = s.repo; token = new TextDecoder().decode(dec);
  }catch{ return say('Password sbagliata.'); }
  try{ await enter(); e.target.reset(); }catch(err){ say(err.message); }
};
$('reset').onclick = () => { localStorage.removeItem(KEY); location.reload(); };
$('filter').onchange = render;
$('addCat').onclick = () => {
  const name = $('newCat').value.trim(), k = slug(name);
  if(!k || data.CATEGORIES[k]) return say('Scrivi un nome nuovo.');
  data.CATEGORIES[k] = name; $('newCat').value = ''; changed(); render();
};
$('addColor').onclick = () => {
  const name = $('newColor').value.trim();
  if(!name) return;
  data.COLORS[name] = $('newHex').value; $('newColor').value = ''; changed(); render();
};
$('addItem').onclick = () => {
  openItem = { name:'', price:0, description:'', category:$('filter').value || Object.keys(data.CATEGORIES)[0] || '', color:'', photos:[] };
  data.PRODUCTS.push(openItem); changed(); render();
};
$('panel').addEventListener('click', e => {
  const t = e.target, box = t.closest('[data-i]'), p = box && data.PRODUCTS[box.dataset.i];
  if(t.dataset.delcat){
    if(data.PRODUCTS.some(x => x.category === t.dataset.delcat)) return say('Prima sposta o elimina i suoi articoli.');
    delete data.CATEGORIES[t.dataset.delcat];
  } else if(t.dataset.delphoto) p.photos.splice(+t.dataset.delphoto, 1);
  else if('delitem' in t.dataset){
    if(t.textContent !== 'Conferma eliminazione') return void (t.textContent = 'Conferma eliminazione');
    data.PRODUCTS.splice(+box.dataset.i, 1);
  } else return;
  openItem = p; changed(); render();
});
$('panel').addEventListener('change', async e => {
  const t = e.target, box = t.closest('[data-i]'), p = box && data.PRODUCTS[box.dataset.i];
  if(t.dataset.rename){ data.CATEGORIES[t.dataset.rename] = t.value.trim() || data.CATEGORIES[t.dataset.rename]; changed(); render(); }
  else if(t.dataset.f){
    p[t.dataset.f] = t.dataset.f === 'price' ? Number(t.value) || 0 : t.value; changed();
    if(t.dataset.f === 'name') box.querySelector('summary').textContent = t.value || 'Senza nome';
  } else if('upload' in t.dataset){
    $('publish').disabled = true;
    try{ for(const f of t.files){ say('Carico la foto…'); await upload(f, p); } say('Foto caricate. Ora premi Pubblica.'); }
    catch(err){ say('Foto non caricata. ' + err.message); }
    $('publish').disabled = false; openItem = p; render();
  }
});
$('publish').onclick = async () => {
  if(data.PRODUCTS.some(p => !p.name.trim())) return say('C’è un articolo senza nome.');
  const names = data.PRODUCTS.map(p => slug(p.name));
  if(new Set(names).size < names.length) return say('Due articoli hanno lo stesso nome: cambiane uno.');
  const text = `// File gestito dalla pagina admin.html: meglio non modificarlo a mano.\nconst DATA = ${JSON.stringify(data, null, 1)};\nconst { CATEGORIES, COLORS, PRODUCTS } = DATA;\n`;
  $('publish').disabled = true; say('Pubblico…');
  try{
    const r = await api(FILE, { message:'Aggiorna catalogo', content:b64(new TextEncoder().encode(text)), sha });
    sha = r.content.sha; dirty = false; say('Pubblicato. Il sito si aggiorna in un paio di minuti.');
  }catch(err){ say(err.message); }
  $('publish').disabled = false;
};
addEventListener('beforeunload', e => { if(dirty) e.preventDefault(); });
$(localStorage.getItem(KEY) ? 'login' : 'setup').hidden = false;
