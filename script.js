// Pop Ice Shop. Vanilla JavaScript, no libraries.
{
  // ---- Edit these to match the shop ----
  const WHATSAPP = '67078125343'; // country code + number, digits only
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

  // ---- Language: Tetun, Bahasa Indonesia, English ----
  const I18N = window.I18N || { en: {} };
  let lang = 'en';
  try { const saved = localStorage.getItem('popice-lang'); if (I18N[saved]) lang = saved; } catch {}
  const t = key => (I18N[lang] && I18N[lang][key]) ?? (I18N.en && I18N.en[key]) ?? key;
  const flavourText = f => {
    const v = (I18N[lang] && I18N[lang]['fl.' + f.id]) || '';
    const [name, text] = v.split('|');
    return { name: name || f.name, text: text || f.text };
  };

  const root = document.documentElement;
  const header = $('#top');
  const nav = $('#nav');
  const menuBtn = $('#menuBtn');
  const themeBtn = $('#themeBtn');
  const grid = $('#grid');
  const cartEl = $('#cart');

  // ---- Light and night mode ----
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : sysDark.matches;
  const paintThemeBtn = () => {
    const dark = isDark();
    themeBtn.classList.toggle('is-dark', dark);
    const label = t(dark ? 'js.toLight' : 'js.toNight');
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
    $('#themeTxt').textContent = t(dark ? 'js.light' : 'js.night');
  };
  themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('popice-theme', next); } catch {}
    paintThemeBtn();
  });
  sysDark.addEventListener('change', paintThemeBtn);

  // ---- 1. Header: sticky shadow and mobile menu ----
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', t(open ? 'js.closeMenu' : 'js.openMenu'));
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
  const waUrl = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  // One order line with the flavour's description, used by the card buttons and the order box
  const itemLine = (f, size, qty) => {
    const { name, text } = flavourText(f);
    return `${qty} x ${name} (${t('js.' + size)}) ${money(PRICES[size] * qty)}\n   ${text}`;
  };
  let filter = 'all';
  const card = f => {
    const { name, text } = flavourText(f);
    return `
    <article class="card reveal in" data-type="${f.type}"${filter !== 'all' && f.type !== filter ? ' hidden' : ''}>
      <div class="well" style="background:${f.well}">
        ${f.tag ? `<span class="tag">${esc(t('tag.' + f.tag))}</span>` : ''}
        <svg viewBox="0 0 120 190" aria-hidden="true"><use href="#cup" style="--a:${f.a};--b:${f.b};--c:${f.c}"/></svg>
      </div>
      <div class="card-body">
        <h3>${esc(name)}</h3>
        <p>${esc(text)}</p>
        <div class="card-foot">
          <span class="price">${money(PRICES.Regular)}</span>
            <a class="add" href="${waUrl(t('js.cardMsg').replace('{item}', itemLine(f, 'Regular', 1)))}" target="_blank" rel="noopener" aria-label="${esc(t('js.orderWa').replace('{name}', name))}">
              <svg viewBox="0 0 32 32" aria-hidden="true"><path class="wa-bubble" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3z"/><path class="wa-phone" d="M11.6 9.4c.3-.3.8-.3 1 .1l1.5 2.6c.2.4.1.8-.2 1.1l-.9.8c.8 1.8 2.3 3.3 4.1 4.1l.8-.9c.3-.3.8-.4 1.1-.2l2.6 1.5c.4.2.4.7.1 1l-1 1.2c-.5.6-1.3.8-2 .6-4-1.2-7.1-4.3-8.3-8.3-.2-.7 0-1.5.6-2z"/></svg>
              ${esc(t('js.order'))}
            </a>
        </div>
      </div>
    </article>`;
  };
  // ---- 3D slider ----
  const dotsEl = $('#dots');
  const prevBtn = $('#prev');
  const nextBtn = $('#next');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  const shown = () => $$('.card:not([hidden])', grid);

  const goTo = (i, smooth = true) => {
    const cards = shown();
    if (!cards.length) return;
    i = Math.max(0, Math.min(cards.length - 1, i));
    const c = cards[i];
    grid.scrollTo({ left: c.offsetLeft - (grid.clientWidth - c.offsetWidth) / 2, behavior: smooth && !reduceMotion.matches ? 'smooth' : 'auto' });
  };

  const tilt = () => {
    const cards = shown();
    const mid = grid.scrollLeft + grid.clientWidth / 2;
    let best = 0, bestD = Infinity;
    cards.forEach((c, i) => {
      const d = (c.offsetLeft + c.offsetWidth / 2 - mid) / (c.offsetWidth || 1); // distance in card widths
      const a = Math.min(Math.abs(d), 3);
      if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
      const rot = Math.max(-50, Math.min(50, -d * 38));
      c.style.transform = `perspective(1100px) translateZ(${-a * 140}px) rotateY(${rot}deg) scale(${1 - a * 0.06})`;
      c.style.opacity = String(Math.max(0.3, 1 - a * 0.28));
      c.style.zIndex = String(100 - Math.round(a * 10));
      c.style.filter = a > 0.5 ? `blur(${Math.min(3, (a - 0.5) * 2).toFixed(1)}px) saturate(${(1 - a * 0.15).toFixed(2)})` : 'none';
    });
    active = best;
    cards.forEach((c, i) => {
      c.classList.toggle('is-active', i === best);
      c.classList.toggle('is-side', i !== best);
    });
    $$('button', dotsEl).forEach((b, i) => b.setAttribute('aria-current', i === best));
    prevBtn.disabled = best === 0;
    nextBtn.disabled = best === cards.length - 1;
  };
  let ticking = false;
  grid.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { tilt(); ticking = false; });
  }, { passive: true });

  const renderDots = () => {
    dotsEl.innerHTML = shown().map((c, i) => `<button type="button" data-i="${i}" aria-label="${esc(t('js.goto').replace('{name}', $('h3', c).textContent))}"></button>`).join('');
  };
  dotsEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTo(Number(b.dataset.i)); });
  prevBtn.addEventListener('click', () => goTo(active - 1));
  nextBtn.addEventListener('click', () => goTo(active + 1));
  grid.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
  });
  // A tap on a side card brings it to the front
  grid.addEventListener('click', e => {
    const c = e.target.closest('.card.is-side');
    if (!c) return;
    e.preventDefault();
    goTo(shown().indexOf(c));
  });
  // Tilt the front cup toward the pointer
  grid.addEventListener('pointermove', e => {
    const c = e.target.closest('.card.is-active');
    if (!c || reduceMotion.matches) return;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    $('.well svg', c).style.transform = `perspective(500px) rotateY(${x * 30}deg) rotateX(${-y * 20}deg)`;
  });
  grid.addEventListener('pointerleave', () => { $$('.well svg', grid).forEach(svg => { svg.style.transform = ''; }); });

  // Autoplay: moves every 3.5 s; pauses on hover, touch or focus, and when off screen
  const playBtn = $('#playBtn');
  const slider = $('.slider');
  let userPaused = reduceMotion.matches, hovering = false, onScreen = false, timer = 0;
  const paintPlay = () => {
    playBtn.classList.toggle('paused', userPaused);
    playBtn.setAttribute('aria-pressed', userPaused);
    playBtn.setAttribute('aria-label', t(userPaused ? 'js.play' : 'js.pause'));
  };
  const schedule = () => {
    clearInterval(timer);
    if (userPaused || hovering || !onScreen || document.hidden) return;
    timer = setInterval(() => goTo(active + 1 >= shown().length ? 0 : active + 1), 3500);
  };
  playBtn.addEventListener('click', () => { userPaused = !userPaused; paintPlay(); schedule(); });
  slider.addEventListener('pointerenter', () => { hovering = true; schedule(); });
  slider.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  slider.addEventListener('focusin', () => { hovering = true; schedule(); });
  slider.addEventListener('focusout', () => { hovering = false; schedule(); });
  grid.addEventListener('touchstart', () => {
    hovering = true; schedule();
    setTimeout(() => { hovering = false; schedule(); }, 6000);
  }, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  const sliderIO = new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; schedule(); }, { threshold: 0.3 });
  sliderIO.observe(slider);

  const sliderRO = new ResizeObserver(() => { goTo(active, false); tilt(); });
  sliderRO.observe(grid);

  const refreshSlider = (i = active) => {
    renderDots();
    prevBtn.setAttribute('aria-label', t('js.prev'));
    nextBtn.setAttribute('aria-label', t('js.next'));
    tilt();
    goTo(i, false);
    tilt();
  };

  const renderCards = () => { grid.innerHTML = FLAVOURS.map(card).join(''); refreshSlider(); };

  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.setAttribute('aria-selected', c === chip));
    filter = chip.dataset.f;
    $$('.card', grid).forEach(c => { c.hidden = filter !== 'all' && c.dataset.type !== filter; });
    refreshSlider(0);
  }));

  // ---- 6. Order builder ----
  const cart = []; // { id, size, qty }
  const byId = id => FLAVOURS.find(f => f.id === id);
  const sumCart = () => cart.reduce((n, it) => n + PRICES[it.size] * it.qty, 0);

  const renderCart = () => {
    cartEl.innerHTML = cart.map((item, i) => {
      const name = flavourText(byId(item.id)).name;
      return `
      <li>
        <span class="name">${esc(name)}</span>
        <select data-i="${i}" aria-label="${esc(t('js.size') + ': ' + name)}">
          ${Object.keys(PRICES).map(s => `<option value="${s}"${s === item.size ? ' selected' : ''}>${esc(t('js.' + s))}</option>`).join('')}
        </select>
        <span class="qty">
          <button type="button" data-i="${i}" data-d="-1" aria-label="${esc(t('js.less'))}">−</button>
          <span>${item.qty}</span>
          <button type="button" data-i="${i}" data-d="1" aria-label="${esc(t('js.more'))}">+</button>
        </span>
      </li>`;
    }).join('');
    $('#cartEmpty').hidden = cart.length > 0;
    $('#total').textContent = cart.length ? t('js.total') + ' ' + money(sumCart()) : '';
    $('#ready').hidden = true;
  };

  // Pick a flavour inside the order box
  const pick = $('#pick');
  const renderPick = () => {
    const keep = pick.value;
    pick.innerHTML = FLAVOURS.map(f => `<option value="${f.id}">${esc(flavourText(f).name)} (${money(PRICES.Regular)})</option>`).join('');
    if (keep) pick.value = keep;
  };
  $('#pickAdd').addEventListener('click', () => {
    const id = pick.value;
    const found = cart.find(it => it.id === id && it.size === 'Regular');
    if (found) found.qty++; else cart.push({ id, size: 'Regular', qty: 1 });
    renderCart();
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

    const lines = cart.map(it => '- ' + itemLine(byId(it.id), it.size, it.qty));
    const how = $('#how');
    message = [
      t('js.hello').replace('{name}', name),
      cart.length ? `${t('js.want')}\n${lines.join('\n')}\n${t('js.total')} ${money(sumCart())}` : t('js.question'),
      how.options[how.selectedIndex].text + '.',
      $('#msg').value.trim(),
    ].filter(Boolean).join('\n\n');

    $('#preview').textContent = message;
    $('#waLink').href = waUrl(message);
    $('#ready').hidden = false;
  });

  $('#copyBtn').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(message); e.target.textContent = t('js.copied'); }
    catch { e.target.textContent = t('js.copyFail'); }
    setTimeout(() => { e.target.textContent = t('f.copy'); }, 2000);
  });

  // ---- Apply a language to the whole page ----
  const setLang = next => {
    lang = I18N[next] ? next : 'en';
    root.lang = lang === 'tet' ? 'tet' : lang;
    try { localStorage.setItem('popice-lang', lang); } catch {}
    // Text comes from i18n.js, which is part of the site, so innerHTML is safe here (some entries use <b> or <br>).
    $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    renderCards();
    paintPlay();
    renderPick();
    renderCart();
    paintThemeBtn();
    setMenu(nav.classList.contains('open'));
  };
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  setLang(lang);

  // ---- Reveal sections as they scroll in ----
  $$('.about-grid > *, .sec-head, .why article, .contact-grid > *').forEach(el => el.classList.add('reveal'));
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); reveal.unobserve(en.target); } });
  }, { threshold: 0.12 });
  $$('.reveal:not(.in)').forEach(el => reveal.observe(el));
}
