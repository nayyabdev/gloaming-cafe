(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, te = new TextEncoder(), ROUNDS = 600000, key = null;
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  async function wrapKey(pass, salt, rounds, use) {
    var base = await crypto.subtle.importKey('raw', te.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: rounds }, base, { name: 'AES-GCM', length: 256 }, false, [use]);
  }
  async function makeFile(pass) {
    var pair = await Seal.makePair(true), pkcs = await crypto.subtle.exportKey('pkcs8', pair.privateKey);
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    var locked = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, await wrapKey(pass, salt, ROUNDS, 'encrypt'), pkcs);
    return { kind: 'cafe-owner-key', v: 1, pub: pair.pub, rounds: ROUNDS, salt: Seal.b64(salt), iv: Seal.b64(iv), key: Seal.b64(locked) };
  }
  async function openFile(f, pass) {
    if (!f || f.kind !== 'cafe-owner-key' || !(f.rounds > 0 && f.rounds <= 5000000)) throw new Error('That is not a key file made by this tool.');
    try {
      var pkcs = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Seal.unb64(f.iv) }, await wrapKey(pass, Seal.unb64(f.salt), f.rounds, 'decrypt'), Seal.unb64(f.key));
    } catch (e) { throw new Error('Wrong password, or the key file is damaged.'); }
    return { priv: await crypto.subtle.importKey('pkcs8', pkcs, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']), pub: f.pub };
  }
  function card(o) {
    var box = el('div', null, 'order'), dl = el('dl'), warn = [];
    function row(a, b) { dl.append(el('dt', a), el('dd', b)); }
    box.append(el('h3', String(o.date) + ' at ' + String(o.time) + ', ' + String(o.guests) + ' guests'));
    var lines = Array.isArray(o.order) ? o.order.filter(Array.isArray) : [];
    var good = lines.every(function (l) { return findDish(l[0]) && Number.isInteger(l[1]) && l[1] > 0; });
    row('Name', String(o.name)); row('Phone', String(o.phone));
    if (o.book) row('Book', findBook(o.book) ? findBook(o.book).title : String(o.book));
    if (o.note) row('Note', String(o.note));
    row('Sealed', String(o.at).replace('T', ' ').slice(0, 16) + ' UTC');
    row('Order', lines.map(function (l) { var d = findDish(l[0]); return String(l[1]) + ' x ' + (d ? d.name : String(l[0])); }).join('\n') || 'At the table');
    if (good) {
      var t = lines.reduce(function (n, l) { return n + findDish(l[0]).price * l[1]; }, 0); row('Total', pounds(t));
      if (t !== o.total) warn.push('The guest saw a different total. Check before you confirm.');
    } else warn.push('Some dishes do not match your menu. Check before you confirm.');
    box.append(dl); warn.forEach(function (w) { box.append(el('p', w, 'warn')); });
    return box;
  }
  async function openText(text, k) {
    var found = Array.from(new Set(text.match(/GL1\.[A-Za-z0-9_-]+/g) || [])), out = [];
    for (var i = 0; i < found.length; i++) {
      try { out.push(card(await Seal.unlock(found[i], k.priv, k.pub))); }
      catch (e) { out.push(el('p', 'Letter ' + (i + 1) + ' in the text could not be opened. It was cut short, changed, or locked for a different key.', 'warn')); }
    }
    return out.length ? out : [el('p', 'No sealed letter found. It starts with GL1.', 'warn')];
  }
  $('make').onclick = async function () {
    var a = $('new1').value, s = $('makeState');
    if (a.length < 12) { s.textContent = 'Use 12 characters or more.'; return; }
    if (a !== $('new2').value) { s.textContent = 'The two passwords are not the same.'; return; }
    s.textContent = 'Making your key'; this.disabled = true;
    try {
      var f = await makeFile(a), back = await openFile(f, a);          // prove the file works before handing it over
      var test = await Seal.unlock(await Seal.lock({ ok: 1 }, f.pub), back.priv, f.pub); if (test.ok !== 1) throw new Error('Self test failed');
      var link = el('a'); link.href = URL.createObjectURL(new Blob([JSON.stringify(f, null, 1)], { type: 'application/json' })); link.download = 'cafe-owner-key.json'; link.click();
      $('pub').value = f.pub; s.textContent = 'Done and tested. Fingerprint: ' + await Seal.fingerprint(f.pub) + '. Now put the public key in config.js.';
    } catch (e) { s.textContent = 'This did not work: ' + e.message; }
    this.disabled = false;
  };
  $('unlock').onclick = async function () {
    var s = $('keyState'), file = $('file').files[0]; key = null; $('open').disabled = true;
    if (!file) { s.textContent = 'Choose your key file first.'; return; }
    s.textContent = 'Checking';
    try {
      var data; try { data = JSON.parse(await file.text()); } catch (e) { throw new Error('That is not a key file made by this tool.'); }
      key = await openFile(data, $('pass').value); $('pass').value = ''; $('open').disabled = false;
      s.textContent = 'Key unlocked. Fingerprint: ' + await Seal.fingerprint(key.pub) + '.' + (key.pub !== CAFE.ownerPublicKey ? ' Note: the public key in config.js is ' + (CAFE.ownerPublicKey ? 'a different one.' : 'still empty.') : ' It matches config.js.');
    } catch (e) { s.textContent = e.message; }
  };
  $('open').onclick = async function () { $('orders').replaceChildren.apply($('orders'), await openText($('text').value, key)); };
  if (!Seal.ready()) $('keyState').textContent = 'This browser does not allow encryption on this page. Open the file in Chrome or Edge.';
})();
