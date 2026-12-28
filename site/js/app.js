(function () {
  'use strict';
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const clamp = v => Math.max(0, Math.min(1, v));
  let cart = {}, kept = '', open = 'kidnapped', locked = null, throwaway = null;

  /* ---- tartan: a real 2/2 twill, each cell shows either the upright or the crossing thread ---- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function sett() {
    const half = [['#4b2947', 12], ['#1c5054', 9], ['#24131f', 3]], ids = Object.keys(cart);
    if (!ids.length) half.push(['#7d4a75', 8], ['#f2c230', 2], ['#24131f', 5], ['#efe6d6', 1]);
    ids.forEach((id, i) => half.push([findDish(id).color, Math.min(10, 1 + cart[id] * 2)], [i % 2 ? '#1c5054' : '#4b2947', 5]));
    const run = half.concat(half.slice(1, -1).reverse()), out = [];
    run.forEach(([c, n]) => { const v = rgb(c); while (n--) out.push(v); });
    return out;
  }
  function weave(cv, rows) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, im = c.createImageData(w, h), s = sett(), n = s.length;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const done = y < rows, up = ((x + y) & 3) < 2, i = (y * w + x) * 4;
      if (!done && x % 2) continue;                       // bare upright threads still waiting
      const t = done && !up ? s[y % n] : s[x % n], k = done ? (up ? 1 : .9) : .6;
      im.data[i] = t[0] * k; im.data[i + 1] = t[1] * k; im.data[i + 2] = t[2] * k; im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    if (rows < h) { c.fillStyle = '#efe6d6'; c.fillRect((Math.sin(rows / 3) * .5 + .5) * (w - 24), rows, 24, 3); }
  }
  let run = 0;
  function loom() {
    const cv = $('loom'), me = ++run, t0 = performance.now();
    document.querySelectorAll('.ribbon').forEach(r => weave(r, 999)); weave($('tie'), 999); weave($('ends'), 999);
    if (calm) return weave(cv, 999);
    (function step(t) { if (me !== run) return; const r = Math.max(0, (t - t0) / 1100) * cv.height; weave(cv, r); if (r < cv.height) requestAnimationFrame(step); })(t0);
  }

  /* ---- menu and order ---- */
  const total = () => Object.keys(cart).reduce((n, id) => n + findDish(id).price * cart[id], 0);
  const pieces = () => Object.values(cart).reduce((a, b) => a + b, 0);
  function change(id, by) { const n = Math.min(20, (cart[id] || 0) + by); if (n > 0) cart[id] = n; else delete cart[id]; drawOrder(); }
  function drawOrder() {
    const ids = Object.keys(cart);
    $('count').textContent = pieces(); $('empty').hidden = !!ids.length; $('totalRow').hidden = !ids.length; $('total').textContent = pounds(total());
    $('lines').replaceChildren(...ids.map(id => {
      const d = findDish(id), li = el('li'), b = (t, by, say) => { const x = el('button', t); x.type = 'button'; x.dataset.k = id + by; x.setAttribute('aria-label', say + ' ' + d.name);
        x.onclick = () => { change(id, by); (document.querySelector('[data-k="' + id + by + '"]') || $('order').querySelector('.btn')).focus(); }; return x; };
      li.append(el('span', d.name), b('−', -1, 'Remove one'), el('b', cart[id]), b('+', 1, 'Add one')); return li;
    }));
    loom(); letter();
  }
  MENU.forEach(([group, dishes]) => {
    const s = el('section'); s.append(el('h3', group));
    dishes.forEach(a => {
      const d = findDish(a[0]), row = el('div', null, 'dish'), thread = el('i'), mid = el('div'), add = el('button', '+', 'round');
      thread.style.background = d.color; mid.append(el('h4', d.name), el('p', d.text), el('p', d.al === 'none' ? 'No listed allergens' : 'Contains ' + d.al, 'al'));
      add.type = 'button'; add.setAttribute('aria-label', 'Add ' + d.name);
      add.onclick = () => { change(d.id, 1); add.classList.add('hit'); setTimeout(() => add.classList.remove('hit'), 300); };
      row.append(thread, mid, el('b', pounds(d.price)), add); s.append(row);
    });
    $('list').append(s);
  });

  /* ---- coffee ---- */
  let cup = 'flat';
  function pour(id) {
    cup = id; const [parts, words] = CUPS[id], d = findDish(id);
    document.querySelectorAll('.lay').forEach((l, i) => { const w = parts[i] / parts.reduce((a, b) => a + b) * 100; l.style.width = w + '%'; l.classList.toggle('thin', w < 20); });
    document.querySelectorAll('#cups button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    $('cup').setAttribute('aria-label', d.name + ' by parts'); $('cupText').textContent = words; $('cupAdd').textContent = 'Add ' + d.name.toLowerCase() + ', ' + pounds(d.price);
  }
  Object.keys(CUPS).forEach(id => { const b = el('button', findDish(id).name); b.type = 'button'; b.dataset.id = id; b.onclick = () => pour(id); $('cups').append(b); });
  $('cupAdd').onclick = () => change(cup, 1);

  /* ---- bookshelf ---- */
  function drawKeep() {
    const b = findBook(open), on = kept === open;
    $('b-keep').textContent = on ? 'On your table. Put it back?' : 'Leave it on my table'; $('b-keep').setAttribute('aria-pressed', on);
    document.querySelectorAll('.spine').forEach(s => { s.classList.toggle('kept', s.dataset.id === kept); s.setAttribute('aria-label', findBook(s.dataset.id).title + (s.dataset.id === kept ? ', kept for your table' : '')); });
    letter();
  }
  function openBook(id, turn) {
    open = id; const b = findBook(id);
    $('b-title').textContent = b.title; $('b-by').textContent = b.by + ', ' + b.year; $('b-text').textContent = b.text; $('b-with').textContent = 'Goes well with: ' + findDish(b.dish).name.toLowerCase() + '.';
    $('b-face').textContent = b.spine; $('cover').style.setProperty('--c', b.color); $('cover').style.setProperty('--i', b.ink);
    document.querySelectorAll('.spine').forEach(s => s.setAttribute('aria-pressed', s.dataset.id === id));
    if (turn && !calm && $('cover').animate) $('cover').animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(0deg)', offset: .25 }, { transform: 'rotateY(-180deg)' }], { duration: 1100, easing: 'cubic-bezier(.5,0,.2,1)' });
    drawKeep();
  }
  [BOOKS.slice(0, 6), BOOKS.slice(6)].forEach(row => {
    const shelf = el('div', null, 'shelf');
    row.forEach(a => {
      const b = findBook(a[0]), s = el('button', null, 'spine'); s.type = 'button'; s.dataset.id = b.id; s.append(el('span', b.spine));
      s.style.setProperty('--c', b.color); s.style.setProperty('--i', b.ink); s.style.height = b.h + '%'; s.style.flexGrow = b.w; s.classList.add('t' + (BOOKS.indexOf(a) * 3 + (BOOKS.indexOf(a) > 7 ? 1 : 0)) % 8);
      s.onclick = () => openBook(b.id, true); shelf.append(s);
    });
    $('case').append(shelf);
  });
  $('b-keep').onclick = () => { kept = kept === open ? '' : open; drawKeep(); };

  /* ---- supper photo moves closer as you scroll ---- */
  const head = () => document.querySelector('header').offsetHeight;
  function fry() {
    const box = $('fryer').getBoundingClientRect(), p = calm ? 1 : clamp(-(box.top - head()) / (box.height - innerHeight + head()));
    if (!calm) $('fry').style.transform = `scale(${1 + p * .22})`;
    document.querySelectorAll('.stage li').forEach((l, i) => l.classList.toggle('on', i === Math.min(3, Math.floor(p * 4))));
  }
  addEventListener('scroll', fry, { passive: true }); addEventListener('resize', fry);

  /* ---- rain ---- */
  const rain = $('rain'), rc = rain.getContext('2d');
  let drops = [], mx = 0, sx = 0;
  function size() { const r = rain.getBoundingClientRect(); rain.width = r.width; rain.height = r.height; drops = Array.from({ length: Math.min(150, r.width / 8) }, () => ({ x: Math.random() * r.width * 1.2, y: Math.random() * r.height, v: 7 + Math.random() * 7 })); }
  function frame(t) {
    if (scrollY < innerHeight * 1.2) {
      rc.clearRect(0, 0, rain.width, rain.height); rc.strokeStyle = 'rgba(233,214,228,.3)'; rc.lineWidth = 1.2; rc.beginPath();
      for (const d of drops) { d.y += d.v; d.x -= d.v * .2; if (d.y > rain.height) { d.y = -20; d.x = Math.random() * rain.width * 1.2; } rc.moveTo(d.x, d.y); rc.lineTo(d.x - d.v * .4, d.y + d.v * 2); }
      rc.stroke(); sx += (mx - sx) * .05; $('scene').style.transform = `scale(1.06) translate(${-sx * 1.4}%, ${scrollY * .012}%)`;
    }
    requestAnimationFrame(frame);
  }
  if (!calm) { size(); addEventListener('resize', size); addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; }); requestAnimationFrame(frame); }

  /* ---- things slide into place as they come into view; without motion they are simply there ---- */
  if (!calm && 'IntersectionObserver' in window) {
    const from = new Map(), put = (q, x) => document.querySelectorAll(q).forEach(e => from.set(e, x));
    put('#list h3, .dish', -90); put('#order', 120); put('.pour', -120); put('.case', -120); put('.tome', 120); put('#photos', 160); put('#hours div', 90);
    const io = new IntersectionObserver(seen => {
      let n = 0;
      seen.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return; io.unobserve(target);
        target.animate([{ transform: `translateX(${from.get(target)}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 750, delay: Math.min(n++, 7) * 55, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      });
    }, { rootMargin: '0px 60px' });
    from.forEach((x, e) => io.observe(e));
  }

  /* ---- photo slider: moves by itself until someone takes over ---- */
  {
    const box = $('photos'), figs = [...box.children]; let play = !calm, near = false, since = 0, hold = false;
    const at = () => { const x = box.scrollLeft; if (x + box.clientWidth >= box.scrollWidth - 4) return figs.length - 1; let b = 0; figs.forEach((f, i) => { if (Math.abs(f.offsetLeft - box.offsetLeft - x) < Math.abs(figs[b].offsetLeft - box.offsetLeft - x)) b = i; }); return b; };
    const ends = () => box.scrollLeft + box.clientWidth >= box.scrollWidth - 4;
    const go = d => { const t = d > 0 && ends() ? 0 : d < 0 && box.scrollLeft < 4 ? figs.length - 1 : Math.max(0, Math.min(figs.length - 1, at() + d)); box.scrollTo({ left: figs[t].offsetLeft - box.offsetLeft, behavior: calm ? 'auto' : 'smooth' }); };
    const set = on => { play = on; $('p-play').textContent = on ? 'Pause' : 'Play'; };
    $('p-prev').onclick = () => { set(false); go(-1); }; $('p-next').onclick = () => { set(false); go(1); }; $('p-play').onclick = () => { set(!play); if (play) go(1); };
    box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); set(false); go(d); } });
    box.addEventListener('pointerdown', () => set(false)); box.addEventListener('pointerenter', () => { hold = true; }); box.addEventListener('pointerleave', () => { hold = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(s => { const on = s[s.length - 1].isIntersecting; if (on && !near) since = Date.now(); near = on; }, { threshold: .4 }).observe(box);
    setInterval(() => { if (play && near && !hold && !document.hidden && Date.now() - since > 2500) go(1); }, 3800); set(play);
  }

  /* ---- hours and booking times, always in UK time ---- */
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function uk() { const o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(p => o[p.type] = p.value); return { date: `${o.year}-${o.month}-${o.day}`, min: +o.hour * 60 + +o.minute }; }
  const dayOf = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const today = uk();
  [2, 3, 4, 5, 6, 0, 1].forEach(i => { const r = el('div', null, i === dayOf(today.date) ? 'now' : ''), h = CAFE.hours[i]; r.append(el('dt', DAYS[i]), el('dd', h ? h[0] + ':00 to ' + h[1] + ':00' : 'Closed')); $('hours').append(r); });
  function times() {
    const now = uk(), v = $('f-date').value, h = v && CAFE.hours[dayOf(v)], keep = $('f-time').value, out = [];
    if (h && v >= now.date && v <= lastDay) for (let m = h[0] * 60; m <= h[1] * 60 - 60; m += 30) if (v > now.date || m > now.min + 30) out.push(hhmm(m));
    $('f-time').replaceChildren(...(out.length ? out : ['']).map(x => { const o = el('option', x || (!v ? 'Pick a date' : !h ? 'Closed' : 'None left')); o.value = x; return o; }));
    if (out.length) $('f-time').value = out.includes(keep) ? keep : out.includes('18:30') ? '18:30' : out[0];
  }
  for (let i = 1; i <= 8; i++) { const o = el('option', i); o.value = i; $('f-guests').append(o); } $('f-guests').value = 2;
  $('f-date').min = today.date;
  const lastDay = new Date(Date.parse(today.date + 'T12:00:00Z') + 90 * 864e5).toISOString().slice(0, 10); $('f-date').max = lastDay;
  { let d = new Date(today.date + 'T12:00:00Z'); do d.setUTCDate(d.getUTCDate() + 1); while (!CAFE.hours[d.getUTCDay()]); $('f-date').value = d.toISOString().slice(0, 10); }
  times();

  /* ---- the letter ---- */
  const nice = s => s ? new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(s + 'T12:00:00Z')) : 'a day to choose';
  function show(o) {
    $('l-top').textContent = 'From ' + (o.name || 'your name here');
    $('l-when').textContent = `A table for ${o.guests} on ${nice(o.date)}${o.time ? ' at ' + o.time : ''}, please.`;
    const f = o.order.map(([id, n]) => n + ' × ' + findDish(id).name).join(', ');
    $('l-food').textContent = f ? `To order: ${f.length > 110 ? f.slice(0, 108) + '…' : f}. ${pounds(o.total)}` : 'We will order when we arrive.';
    $('l-book').textContent = o.book && findBook(o.book) ? 'Please leave ' + findBook(o.book).spine + ' on the table.' : '';
    $('l-note').textContent = o.note ? (o.note.length > 90 ? o.note.slice(0, 88) + '…' : o.note) : '';
  }
  const read = () => ({ v: 1, name: $('f-name').value.trim(), phone: $('f-phone').value.trim(), date: $('f-date').value, time: $('f-time').value, guests: +$('f-guests').value, note: $('f-note').value.trim(), book: kept, order: Object.entries(cart), total: total() });
  function letter() { if (!locked) show(read()); }
  $('form').addEventListener('input', e => { if (e.target.id === 'f-date') times(); letter(); });
  function freeze(on) { for (const f of $('form').elements) f.disabled = on; }
  function reset() { locked = throwaway = null; freeze(false); $('env').classList.remove('sealed'); $('after').hidden = true; $('send').hidden = true; $('err').textContent = ''; letter(); }
  $('form').addEventListener('submit', async e => {
    e.preventDefault(); if (locked) return;
    const picked = $('f-time').value; times();
    const o = read(), bad = !o.name ? ['f-name', 'Please add your name.'] : o.phone.replace(/\D/g, '').length < 7 ? ['f-phone', 'Please add a phone number we can ring.'] : !o.date ? ['f-date', 'Please pick a date.'] : o.date < uk().date ? ['f-date', 'That day has already passed. Please pick a later one.'] : o.date > lastDay ? ['f-date', 'We take bookings up to 90 days ahead. Please pick a nearer day.'] : !CAFE.hours[dayOf(o.date)] ? ['f-date', 'We are closed on ' + DAYS[dayOf(o.date)] + 's. Please pick another day.'] : !o.time ? ['f-date', 'No tables are left that day. Please pick another.'] : o.time !== picked ? ['f-time', 'That time has just passed. Please check the new one.'] : null;
    if (bad) { $('err').textContent = bad[1]; $(bad[0]).focus(); return; }
    if (!Seal.ready()) { $('err').textContent = 'This browser cannot encrypt here. Please ring us instead.'; return; }
    const live = !CAFE.sample;
    if (live && !(CAFE.ownerPublicKey && (CAFE.whatsapp || CAFE.endpoint))) { $('err').textContent = 'Online booking is not open yet. Please ring us.'; return; }
    freeze(true); $('err').textContent = '';
    try {
      o.at = new Date().toISOString();
      let pub = CAFE.ownerPublicKey;
      if (!live) { throwaway = await Seal.makePair(false); pub = throwaway.pub; }
      const text = await Seal.lock(o, pub);
      let said = 'Sealed. This is a sample cafe, so nothing was sent. Below is all anyone in between would see.';
      if (live && CAFE.endpoint) { const r = await fetch(CAFE.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ letter: text }) }); if (!r.ok) throw new Error('send'); said = 'Sealed and delivered. We will ring you to confirm the table.'; }
      else if (live) { said = 'Sealed, not sent yet. Press the button to send it, and we will ring to confirm.'; $('send').href = 'https://wa.me/' + CAFE.whatsapp + '?text=' + encodeURIComponent(text); $('send').hidden = false; }
      locked = text; $('cipher').textContent = text; $('status').textContent = said; $('unseal').hidden = live; $('after').hidden = false; $('env').classList.add('sealed');
    } catch (x) { locked = throwaway = null; freeze(false); $('err').textContent = 'The letter could not be sent. Please try again or ring us.'; }
  });
  $('unseal').onclick = async () => {
    try { show(await Seal.unlock(locked, throwaway.privateKey, throwaway.pub)); $('env').classList.remove('sealed'); $('unseal').hidden = true; $('status').textContent = 'Opened with the matching private key. In the real cafe only the owner holds it.'; }
    catch (x) { $('status').textContent = 'The letter could not be opened.'; }
  };
  $('again').onclick = () => { reset(); $('f-name').focus(); };

  /* ---- start; on claude.ai an updated page puts back what was typed ---- */
  const hot = window.claude && window.claude.hot, F = ['f-name', 'f-phone', 'f-date', 'f-time', 'f-guests', 'f-note'];
  function start(s) {
    if (s && s.cart) { for (const id in s.cart) if (findDish(id)) cart[id] = s.cart[id]; F.forEach(id => { if (s.f && s.f[id]) { $(id).value = s.f[id]; if (id === 'f-date') times(); } }); }
    pour(s && CUPS[s.cup] ? s.cup : 'flat'); drawOrder(); if (s && findBook(s.kept)) kept = s.kept; openBook(s && findBook(s.open) ? s.open : open); fry();
  }
  if (hot && hot.snapshot) hot.snapshot(() => ({ cart, cup, kept, open, f: Object.fromEntries(F.map(id => [id, $(id).value])) }));
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
