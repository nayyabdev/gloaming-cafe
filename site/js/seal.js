/* Locks a booking in the customer's browser so only the cafe owner's private key opens it.
   ECDH P-256 with a fresh key for every letter, HKDF-SHA-256, AES-256-GCM. Uses the browser's
   own Web Crypto, no outside library.
   Text form: "GL1." + base64url( one-time public key 65 bytes | iv 12 bytes | locked data ) */
(function () {
  var te = new TextEncoder(), td = new TextDecoder('utf-8', { fatal: true });
  var CURVE = { name: 'ECDH', namedCurve: 'P-256' }, PAD = 512;
  function b64(buf) {
    var s = ''; new Uint8Array(buf).forEach(function (b) { s += String.fromCharCode(b); });
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64(s) {
    var bin = atob(s.replace(/-/g, '+').replace(/_/g, '/')), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function join() {
    var parts = [].slice.call(arguments).map(function (p) { return new Uint8Array(p); });
    var out = new Uint8Array(parts.reduce(function (n, p) { return n + p.length; }, 0)), at = 0;
    parts.forEach(function (p) { out.set(p, at); at += p.length; });
    return out;
  }
  async function orderKey(priv, pub, oneTime, owner, use) {
    var secret = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
    var base = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: oneTime, info: join(te.encode('gloaming letter v1'), owner) },
      base, { name: 'AES-GCM', length: 256 }, false, [use]);
  }
  window.Seal = {
    b64: b64, unb64: unb64,
    ready: function () { return !!(window.isSecureContext && window.crypto && crypto.subtle); },
    makePair: async function (extractable) {
      var pair = await crypto.subtle.generateKey(CURVE, !!extractable, ['deriveBits']);
      return { privateKey: pair.privateKey, pub: b64(await crypto.subtle.exportKey('raw', pair.publicKey)) };
    },
    lock: async function (data, ownerPub) {
      var ownerRaw = unb64(ownerPub);
      var owner = await crypto.subtle.importKey('raw', ownerRaw, CURVE, false, []);
      var one = await crypto.subtle.generateKey(CURVE, false, ['deriveBits']);
      var oneRaw = await crypto.subtle.exportKey('raw', one.publicKey);
      var key = await orderKey(one.privateKey, owner, oneRaw, ownerRaw, 'encrypt');
      var json = te.encode(JSON.stringify(data));
      var plain = new Uint8Array(Math.ceil((json.length + 1) / PAD) * PAD).fill(32);   // spaces hide the exact length
      plain.set(json);
      var iv = crypto.getRandomValues(new Uint8Array(12));
      var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, plain);
      return 'GL1.' + b64(join(oneRaw, iv, ct));
    },
    unlock: async function (text, privateKey, ownerPub) {
      if (text.slice(0, 4) !== 'GL1.') throw new Error('Not a sealed letter');
      var all = unb64(text.slice(4)), oneRaw = all.slice(0, 65), iv = all.slice(65, 77);
      var one = await crypto.subtle.importKey('raw', oneRaw, CURVE, false, []);
      var key = await orderKey(privateKey, one, oneRaw, unb64(ownerPub), 'decrypt');
      return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, all.slice(77))));
    },
    fingerprint: async function (pub) {
      var d = new Uint8Array(await crypto.subtle.digest('SHA-256', unb64(pub)));
      return Array.from(d.slice(0, 8)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('').replace(/(.{4})(?=.)/g, '$1 ');
    }
  };
})();
