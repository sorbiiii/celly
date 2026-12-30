// Carrello: salvato nel browser e, se si è fatto l'accesso, anche nell'account.
(function(){
  const get = k => localStorage.getItem(k);
  const read = () => { try { return JSON.parse(get('rc-cart')) || []; } catch { return []; } };
  const store = items => localStorage.setItem('rc-cart', JSON.stringify(items));
  const eur = n => Number(n).toFixed(2).replace('.', ',') + ' EUR';
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const $ = id => document.getElementById(id);
  // Solo le borsette ancora in vendita, con prezzo e foto aggiornati
  const rows = () => read().map(r => ({ qty:r.qty, p:PRODUCTS.find(p => p.name === r.name) })).filter(r => r.p);
  let sb = null, user = null, synced = false;

  function change(name, delta){
    const items = read();
    const row = items.find(r => r.name === name);
    if(row) row.qty = Math.min(99, row.qty + delta);
    else if(delta > 0) items.push({ name, qty:delta });
    store(items.filter(r => r.qty > 0));
    localStorage.setItem('rc-dirty', '1');
    render(); push();
  }

  async function push(){
    if(!user || !synced) return false;
    const items = read();
    const { error } = await sb.from('carts').upsert({ user_id:user.id, items, updated_at:new Date().toISOString() });
    if(!error && JSON.stringify(items) === JSON.stringify(read())) localStorage.removeItem('rc-dirty');
    return !error;
  }

  async function sync(){
    const { data, error } = await sb.from('carts').select('items').eq('user_id', user.id).maybeSingle();
    if(error) return; // meglio non sovrascrivere il carrello dell'account
    const owner = get('rc-owner'), remote = data?.items || [];
    if(owner !== user.id){
      // carrello fatto da ospite: si unisce a quello dell'account
      const merged = new Map(remote.map(r => [r.name, r.qty]));
      if(!owner) read().forEach(r => merged.set(r.name, Math.max(r.qty, merged.get(r.name) || 0)));
      store([...merged].map(([name,qty]) => ({ name, qty })));
      localStorage.setItem('rc-dirty', '1');
    } else if(!get('rc-dirty')) store(remote);
    localStorage.setItem('rc-owner', user.id);
    synced = true;
    render();
    if(get('rc-dirty')) push();
  }

  function render(){
    const list = rows(), count = list.reduce((n,r) => n + r.qty, 0);
    const badge = $('cartCount');
    if(badge){ badge.textContent = count; badge.hidden = !count; }
    if(!$('cart')) return;
    // Fino a 5 borsette non ancora nel carrello, le più recenti per prime
    const others = PRODUCTS.map((p,i) => ({p,i})).filter(({p}) => p.photos?.[0] && !list.some(r => r.p === p)).reverse().slice(0,5);
    $('suggest').innerHTML = others.length ? `<h2>Potrebbe interessarti</h2><div>${others.map(({p,i}) =>
      `<a href="product.html?id=${i}"><img src="images/${esc(p.photos[0])}" alt="${esc(p.name)}" loading="lazy"></a>`).join('')}</div>` : '';
    if(!list.length){
      $('cart').innerHTML = `<svg class="bag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 6h14v16H5zM9 6c0-4 6-4 6 0"/></svg>
        <p class="upper">Il tuo carrello è vuoto</p><p>Gli articoli aggiunti verranno mostrati qui</p>`;
      return;
    }
    const total = list.reduce((n,r) => n + (r.p.price || 0) * r.qty, 0);
    const message = `Ciao! Vorrei ordinare:\n\n${list.map(r => `• ${r.qty} × ${r.p.name} (${r.p.color || 'colore unico'}): ${eur((r.p.price || 0) * r.qty)}`).join('\n')}\n\nTotale (spedizione esclusa): ${eur(total)}`;
    $('cart').innerHTML = list.map(({p,qty}) => `
      <div class="line" data-name="${esc(p.name)}">
        <img src="${p.photos?.[0] ? 'images/' + esc(p.photos[0]) : ''}" alt="">
        <div><h2>${esc(p.name)}</h2><p>${eur((p.price || 0) * qty)}</p>
          <div class="qty"><button data-delta="-1" aria-label="Togli uno">−</button><span>${qty}</span><button data-delta="1" aria-label="Aggiungi uno">+</button>
          <button data-delta="-99" class="remove">Rimuovi</button></div></div>
      </div>`).join('') + `
      <p class="total"><span>Totale</span><strong>${eur(total)}</strong></p>
      <a class="ask wide" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}">Invia l’ordine su WhatsApp</a>
      <p>Spedizione e pagamento si concordano in chat.</p>
      ${user ? `<p>Carrello salvato nell’account ${esc(user.email)}.</p>` : '<p><a href="account.html">Accedi</a> per ritrovare il carrello anche su altri dispositivi.</p>'}`;
  }

  function accountPage(){
    if(!$('account')) return;
    const msg = t => $('authMsg').textContent = t;
    $('authForm').hidden = !!user || !sb;
    $('logged').hidden = !user;
    if(!sb) return msg('L’accesso non è disponibile in questo momento. Il carrello resta salvato su questo dispositivo.');
    if(user){ $('who').textContent = user.email; msg(''); }
  }

  async function submit(e){
    e.preventDefault();
    const msg = t => $('authMsg').textContent = t;
    const signup = e.submitter?.value === 'signup';
    const cred = { email:$('email').value.trim(), password:$('password').value };
    msg('Un momento…');
    const { data, error } = signup
      ? await sb.auth.signUp({ ...cred, options:{ emailRedirectTo:location.href } })
      : await sb.auth.signInWithPassword(cred);
    if(error) msg(signup ? 'Registrazione non riuscita: ' + error.message : 'Accesso non riuscito. Controlla email e password.');
    else if(!data.session) msg('Controlla la tua email per confermare la registrazione.');
    else msg('');
  }

  async function logout(){
    if(get('rc-dirty') && !(await push())) return $('authMsg').textContent = 'Carrello non ancora salvato. Controlla la connessione e riprova.';
    await sb.auth.signOut({ scope:'local' });
    ['rc-cart','rc-owner','rc-dirty'].forEach(k => localStorage.removeItem(k));
    render();
  }

  function connect(){
    if(!CONFIG.supabaseUrl || !CONFIG.supabaseKey) return accountPage();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js';
    s.onerror = accountPage;
    s.onload = () => {
      sb = supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
      sb.auth.onAuthStateChange((_, session) => setTimeout(() => {
        const next = session?.user || null;
        const isNew = next && next.id !== user?.id;
        user = next;
        if(!user) synced = false;
        accountPage(); render();
        if(isNew) sync();
      }));
    };
    document.head.appendChild(s);
  }

  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if(add){
      change(add.dataset.add, 1);
      add.textContent = 'Aggiunta al carrello';
      setTimeout(() => add.textContent = 'Aggiungi al carrello', 1500);
    }
    const q = e.target.closest('[data-delta]');
    if(q) change(q.closest('[data-name]').dataset.name, +q.dataset.delta);
    if(e.target.id === 'logout') logout();
  });
  addEventListener('storage', render);
  addEventListener('pageshow', render);
  document.addEventListener('DOMContentLoaded', () => {
    $('authForm')?.addEventListener('submit', submit);
    render(); connect();
  });
})();
