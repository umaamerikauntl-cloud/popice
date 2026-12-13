// Pop Ice Shop. Vanilla JavaScript, no libraries.
{
  // ---- Edit these to match the shop ----
  const WHATSAPP = '67077000000'; // country code + number, digits only
  const PRICES = { Regular: 1.00, Large: 1.50 };

  // a = bottom colour, b = top colour, c = drizzle colour, well = card background
  const FLAVOURS = [
    { id: 'choc',    name: 'Chocolate',    type: 'choc',   tag: 'Best seller', text: 'Rich cocoa with milk and chocolate rice.', a: '#6b3418', b: '#9a5a32', c: '#2e1307', well: '#f3dcc8' },
    { id: 'straw',   name: 'Strawberry',   type: 'fruit',  tag: '',            text: 'Sweet strawberry with a pink milk swirl.', a: '#ff4f8b', b: '#ffc0d3', c: '#c4124f', well: '#ffe0ea' },
    { id: 'mango',   name: 'Mango',        type: 'fruit',  tag: 'In season',   text: 'Ripe mango blended thick and cold.',       a: '#ff9f1c', b: '#ffd166', c: '#e85d04', well: '#fff0cc' },
    { id: 'avocado', name: 'Avocado',      type: 'creamy', tag: '',            text: 'Smooth avocado with chocolate drizzle.',   a: '#8cbf3f', b: '#c9e38f', c: '#5a2d12', well: '#eaf5d6' },
    { id: 'taro',    name: 'Taro',         type: 'creamy', tag: '',            text: 'Purple taro, nutty and lightly sweet.',    a: '#8e6bbf', b: '#cdb6ee', c: '#5b3b8c', well: '#efe5fb' },
    { id: 'durian',  name: 'Durian',       type: 'creamy', tag: '',            text: 'Strong, creamy durian for durian fans.',    a: '#e8c547', b: '#f6e7a1', c: '#a8861a', well: '#fbf3d2' },
    { id: 'coconut', name: 'Coconut',      type: 'creamy', tag: '',            text: 'Coconut milk with a little palm sugar.',   a: '#e9e2d4', b: '#ffffff', c: '#a07a4b', well: '#f4efe6' },
    { id: 'melon',   name: 'Melon',        type: 'fruit',  tag: '',            text: 'Light and fresh honeydew melon.',          a: '#6fd08c', b: '#c6f0d0', c: '#2f9a55', well: '#e0f7e6' },
    { id: 'grape',   name: 'Grape',        type: 'fruit',  tag: '',            text: 'Tangy grape with crushed ice.',            a: '#7b2d8b', b: '#c27bd1', c: '#4b145a', well: '#f2dff6' },
    { id: 'bubble',  name: 'Bubble gum',   type: 'fruit',  tag: 'Kids pick',   text: 'Bright blue bubble gum flavour.',          a: '#4cc3e8', b: '#b9ecfa', c: '#ff6fa5', well: '#dff5fc' },
    { id: 'capp',    name: 'Cappuccino',   type: 'choc',   tag: '',            text: 'Coffee and milk, blended icy.',             a: '#a26b45', b: '#e3c3a4', c: '#4a2a15', well: '#f3e4d6' },
    { id: 'oreo',    name: 'Cookies and cream', type: 'choc', tag: 'New',      text: 'Vanilla milk with crushed cookies.',       a: '#d9d4cf', b: '#f7f4f1', c: '#2b2523', well: '#efebe7' },
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = n => '$' + n.toFixed(2);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  document.documentElement.classList.add('js');
  $('#year').textContent = new Date().getFullYear();

  // ---- Light and night mode ----
  const root = document.documentElement;
  const themeBtn = $('#themeBtn');
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : sysDark.matches;
  const paintThemeBtn = () => {
    const dark = isDark();
    themeBtn.classList.toggle('is-dark', dark);
    const label = dark ? 'Switch to light mode' : 'Switch to night mode';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
    $('#themeTxt').textContent = dark ? 'Light' : 'Night';
  };
  themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('popice-theme', next); } catch {}
    paintThemeBtn();
  });
  sysDark.addEventListener('change', paintThemeBtn);
  paintThemeBtn();

  // ---- 1. Header: sticky shadow and mobile menu ----
  const header = $('#top');
  const nav = $('#nav');
  const menuBtn = $('#menuBtn');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Highlight the nav link for the section on screen
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  // ---- 4. Flavour cards and filters ----
  const grid = $('#grid');
  const card = f => `
    <article class="card reveal" data-type="${f.type}">
      <div class="well" style="background:${f.well}">
        ${f.tag ? `<span class="tag">${esc(f.tag)}</span>` : ''}
        <svg viewBox="0 0 120 190" aria-hidden="true"><use href="#cup" style="--a:${f.a};--b:${f.b};--c:${f.c}"/></svg>
      </div>
      <div class="card-body">
        <h3>${esc(f.name)}</h3>
        <p>${esc(f.text)}</p>
        <div class="card-foot">
          <span class="price">${money(PRICES.Regular)}</span>
          <button class="add" type="button" data-id="${f.id}" aria-label="Add ${esc(f.name)} to order">Add</button>
        </div>
      </div>
    </article>`;
  grid.innerHTML = FLAVOURS.map(card).join('');

  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.setAttribute('aria-selected', c === chip));
    const f = chip.dataset.f;
    $$('.card', grid).forEach(c => { c.hidden = f !== 'all' && c.dataset.type !== f; });
  }));

  // ---- 6. Order builder ----
  const cart = []; // { id, size, qty }
  const cartEl = $('#cart');
  const byId = id => FLAVOURS.find(f => f.id === id);

  const renderCart = () => {
    cartEl.innerHTML = cart.map((item, i) => `
      <li>
        <span class="name">${esc(byId(item.id).name)}</span>
        <select data-i="${i}" aria-label="Size for ${esc(byId(item.id).name)}">
          ${Object.keys(PRICES).map(s => `<option${s === item.size ? ' selected' : ''}>${s}</option>`).join('')}
        </select>
        <span class="qty">
          <button type="button" data-i="${i}" data-d="-1" aria-label="One less">−</button>
          <span>${item.qty}</span>
          <button type="button" data-i="${i}" data-d="1" aria-label="One more">+</button>
        </span>
      </li>`).join('');
    $('#cartEmpty').hidden = cart.length > 0;
    const sum = cart.reduce((t, it) => t + PRICES[it.size] * it.qty, 0);
    $('#total').textContent = cart.length ? 'Total ' + money(sum) : '';
    $('#ready').hidden = true;
  };

  grid.addEventListener('click', e => {
    const btn = e.target.closest('.add');
    if (!btn) return;
    const found = cart.find(it => it.id === btn.dataset.id && it.size === 'Regular');
    if (found) found.qty++; else cart.push({ id: btn.dataset.id, size: 'Regular', qty: 1 });
    renderCart();
    btn.textContent = 'Added';
    btn.classList.add('done');
    setTimeout(() => { btn.textContent = 'Add'; btn.classList.remove('done'); }, 1200);
  });

  cartEl.addEventListener('click', e => {
    const b = e.target.closest('button[data-d]');
    if (!b) return;
    const it = cart[b.dataset.i];
    it.qty += Number(b.dataset.d);
    if (it.qty < 1) cart.splice(b.dataset.i, 1);
    renderCart();
  });
  cartEl.addEventListener('change', e => {
    if (e.target.matches('select')) { cart[e.target.dataset.i].size = e.target.value; renderCart(); }
  });

  const form = $('#orderForm');
  let message = '';
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#name').value.trim();
    $('#nameErr').hidden = !!name;
    if (!name) { $('#name').focus(); return; }

    const lines = cart.map(it => `- ${it.qty} x ${byId(it.id).name} (${it.size}) ${money(PRICES[it.size] * it.qty)}`);
    const sum = cart.reduce((t, it) => t + PRICES[it.size] * it.qty, 0);
    message = [
      `Hello Pop Ice Shop, this is ${name}.`,
      cart.length ? `I would like to order:\n${lines.join('\n')}\nTotal ${money(sum)}` : 'I have a question.',
      $('#how').value + '.',
      $('#msg').value.trim(),
    ].filter(Boolean).join('\n\n');

    $('#preview').textContent = message;
    $('#waLink').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
    $('#ready').hidden = false;
  });

  $('#copyBtn').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(message); e.target.textContent = 'Copied'; }
    catch { e.target.textContent = 'Select the text above to copy'; }
    setTimeout(() => { e.target.textContent = 'Copy message'; }, 2000);
  });

  renderCart();

  // ---- Reveal sections as they scroll in ----
  $$('.about-grid > *, .sec-head, .why article, .contact-grid > *').forEach(el => el.classList.add('reveal'));
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); reveal.unobserve(en.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => reveal.observe(el));
}
