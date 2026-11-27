/* Rashirekha - free trial and licence keys
 *
 * A licence key looks like  OJK-<payload>.<signature>
 *   payload   = base64url(JSON {v:1, n:name, c:contact, x:"YYYY-MM-DD"|null expiry, d:deviceId|null, i:issued, k:id})
 *   signature = ECDSA P-256 / SHA-256 over the ASCII text of <payload>, base64url (64 bytes, r||s)
 * The app holds only the public key, so keys can be checked offline but not forged.
 */
const LIC = (() => {
  const DAY = 86400000;
  const KEY_TRIAL = 'ojk-trial', KEY_LIC = 'ojk-license', KEY_DEV = 'ojk-device';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const b64uDecode = s => {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    const bin = atob(s), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  // Device ID: random, created once per device and browser; used only for device-locked keys.
  function deviceId() {
    let id = store.get(KEY_DEV);
    if (!id || !/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(id)) {
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint8Array(8);
      crypto.getRandomValues(r);
      id = Array.from(r, b => A[b % A.length]).join('').replace(/^(.{4})/, '$1-');
      store.set(KEY_DEV, id);
    }
    return id;
  }

  // Trial: first-use date and the latest date seen (so moving the clock back does not add days).
  function trial() {
    const now = Date.now();
    let s = null;
    try { s = JSON.parse(store.get(KEY_TRIAL) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s.first !== 'number') s = { first: now, seen: now };
    const clockBack = now < s.seen - DAY;
    s.seen = Math.max(s.seen, now);
    store.set(KEY_TRIAL, JSON.stringify(s));
    const used = Math.floor((s.seen - s.first) / DAY);
    const left = Math.max(0, APP_CONFIG.trialDays - used);
    return { left, expired: left <= 0, clockBack };
  }

  let pubKeyP = null;
  const publicKey = () => (pubKeyP = pubKeyP || crypto.subtle.importKey('raw', b64uDecode(APP_CONFIG.publicKey), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']));

  // Returns {ok:true, info} or {ok:false, reason:'format'|'signature'|'expired'|'device', info?}
  async function verify(key) {
    const m = String(key || '').replace(/\s+/g, '').match(/^OJK-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/);
    if (!m) return { ok: false, reason: 'format' };
    let good = false;
    try { good = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await publicKey(), b64uDecode(m[2]), new TextEncoder().encode(m[1])); }
    catch (e) { good = false; }
    if (!good) return { ok: false, reason: 'signature' };
    let info;
    try { info = JSON.parse(new TextDecoder().decode(b64uDecode(m[1]))); } catch (e) { return { ok: false, reason: 'format' }; }
    if (info.v !== 1) return { ok: false, reason: 'format' };
    if (info.d && info.d !== deviceId()) return { ok: false, reason: 'device', info };
    if (info.x && todayISO() > info.x) return { ok: false, reason: 'expired', info };
    return { ok: true, info };
  }

  // Overall state for the UI: {mode:'licensed'|'trial'|'locked', info?, trial, lapsed?}
  async function status() {
    const key = store.get(KEY_LIC), tr = trial();
    if (key) {
      const r = await verify(key);
      if (r.ok) return { mode: 'licensed', info: r.info, key, trial: tr };
      if (r.reason === 'expired') return { mode: tr.expired ? 'locked' : 'trial', lapsed: r.info, trial: tr };
    }
    return { mode: tr.expired ? 'locked' : 'trial', trial: tr };
  }
  async function activate(key) {
    const r = await verify(key);
    if (r.ok) store.set(KEY_LIC, String(key).replace(/\s+/g, ''));
    return r;
  }
  return { status, activate, verify, deviceId, todayISO };
})();
