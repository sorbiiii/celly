// Carrello: salvato nel browser e, se si è fatto l'accesso, anche nell'account.
(function(){
  const get = k => localStorage.getItem(k);
  const read = () => { try { return JSON.parse(get('rc-cart')) || []; } catch { return []; } };
  const store = items => localStorage.setItem('rc-cart', JSON.stringify(items));
  const eur = n => Number(n).toFixed(2).replace('.', ',') + ' EUR';
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const $ = id => document.getElementById(id);
  // Solo le borsette ancora in vendita, con prezzo e foto aggiornati
  const rows = () => read().map(r => ({ qty:Math.max(1, Math.min(99, parseInt(r.qty, 10) || 1)), p:PRODUCTS.find(p => p.name === r.name) })).filter(r => r.p);
  let sb = null, user = null, synced = false, authReady = false;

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
    // finché Supabase non risponde vale l'ultimo accesso ricordato dal browser
    document.body.classList.toggle('logged', authReady ? !!user : !!get('rc-owner'));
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

  const say = t => $('authMsg').textContent = t;
  let signup = false, busy = false;

  function accountPage(){
    if(!$('account')) return;
    $('authForm').hidden = !!user;
    $('logged').hidden = !user;
    if(user){ $('who').textContent = user.email; say(''); }
    else if(!sb) say('L’accesso non è disponibile in questo momento. Il carrello resta salvato su questo dispositivo.');
  }

  function setError(id, text){
    $(id + 'Error').textContent = text;
    $(id).setAttribute('aria-invalid', !!text);
  }

  function check(id){
    const v = $(id).value;
    let error = '';
    if(id === 'email') error = !v.trim() ? 'Il campo email è obbligatorio' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'Inserisci un indirizzo email valido' : '';
    else if(!v) error = id === 'password' ? 'Il campo password è obbligatorio' : 'Ripeti la password';
    else if(signup && id === 'password' && v.length < 8) error = 'La password deve avere almeno 8 caratteri';
    else if(id === 'confirm' && v !== $('password').value) error = 'Le due password non coincidono';
    setError(id, error);
    return !error;
  }

  const fields = () => signup ? ['email','password','confirm'] : ['email','password'];

  function setMode(next){
    signup = next;
    $('authTitle').textContent = $('authSubmit').textContent = signup ? 'Crea un account' : 'Accedi';
    $('switch').textContent = signup ? 'Accedi' : 'Crea un account';
    $('switchText').textContent = signup ? 'Hai già un account?' : 'Non hai ancora un account?';
    $('confirmField').hidden = !signup;
    $('password').autocomplete = signup ? 'new-password' : 'current-password';
    $('confirm').value = '';
    ['email','password','confirm'].forEach(id => setError(id, ''));
    say('');
  }

  async function submit(e){
    e.preventDefault();
    if(busy) return;
    say('');
    const wrong = fields().filter(id => !check(id));
    if(wrong.length) return $(wrong[0]).focus();
    if(!sb) return say('Collegamento non ancora pronto. Riprova tra un momento.');
    const cred = { email:$('email').value.trim(), password:$('password').value };
    busy = $('authSubmit').disabled = true;
    say('Un momento…');
    try {
      const { data, error } = signup
        ? await sb.auth.signUp({ ...cred, options:{ emailRedirectTo:location.href } })
        : await sb.auth.signInWithPassword(cred);
      if(error?.status === 429) say('Troppi tentativi. Aspetta qualche minuto e riprova.');
      else if(error) say(signup ? 'Non è stato possibile creare l’account. Se sei già registrato, accedi.' : 'Email o password non corretti.');
      else if(!data.session) say('Controlla la tua email per confermare la registrazione.');
      else { say(''); $('authForm').reset(); }
    } catch {
      say('Connessione non riuscita. Riprova.');
    } finally {
      busy = $('authSubmit').disabled = false;
    }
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
    s.integrity = 'sha384-52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV';
    s.crossOrigin = 'anonymous';
    s.onerror = accountPage;
    s.onload = () => {
      sb = supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
      sb.auth.onAuthStateChange((_, session) => setTimeout(() => {
        const next = session?.user || null;
        const isNew = next && next.id !== user?.id;
        user = next;
        authReady = true;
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
    if($('authForm')){
      $('authForm').addEventListener('submit', submit);
      $('switch').addEventListener('click', () => setMode(!signup));
      ['email','password','confirm'].forEach(id => $(id).addEventListener('input', () => { if($(id + 'Error').textContent) check(id); }));
      document.querySelectorAll('[data-eye]').forEach(b => b.addEventListener('click', () => {
        const input = $(b.dataset.eye), show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        b.textContent = show ? 'Nascondi' : 'Mostra';
      }));
      const p = [...PRODUCTS].reverse().find(p => p.photos?.[0]);
      if(p) $('window').innerHTML = `<img src="images/${esc(p.photos[0])}" alt="">`;
    }
    render(); connect();
  });
})();
