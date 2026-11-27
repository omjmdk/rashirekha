/* Rashirekha - user interface, charts, PDF, print */
/* ===== HELPERS ===== */
let lang = 'en', style = 'east', nodeMode = 'mean', edited = false, R = null;
try { lang = localStorage.getItem('kl-lang') || 'en'; style = localStorage.getItem('kl-style') || 'east'; nodeMode = localStorage.getItem('kl-node') || 'mean'; } catch (e) {}
const LI = () => (lang === 'or' ? 1 : 0);
const t = k => L2[k][LI()];
const nm = (k, i) => N[k][LI()][i];
const OD = '୦୧୨୩୪୫୬୭୮୯';
const num = s => (lang === 'or' ? String(s).replace(/[0-9]/g, d => OD[d]) : String(s));
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plName = k => nm('pl', ENG.KEYS.indexOf(k));

function dms(x) {
  let d = Math.floor(x), mf = (x - d) * 60, m = Math.floor(mf), s = Math.round((mf - m) * 60);
  if (s === 60) { s = 0; m++; } if (m === 60) { m = 0; d++; }
  return num(`${d}°${pad(m)}′${pad(s)}″`);
}
const local = (jdUT, tz) => ENG.cal(jdUT + tz / 24);
const fmtDate = c => num(`${pad(c.d)}-${pad(c.m)}-${c.y}`);
function fmtTime(c) { const mins = Math.round(c.h * 60); return num(`${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`); }
function fmtDT(jdUT, tz, refDay) {
  const c = local(jdUT + 0.5 / 1440, tz);
  return (refDay && refDay.d === c.d && refDay.m === c.m && refDay.y === c.y) ? fmtTime(c) : `${fmtTime(c)}, ${fmtDate(c)}`;
}
const tithiName = i => { const n = i % 15; return n === 14 ? nm('tithi', i < 15 ? 14 : 15) : nm('tithi', n); };
const karanaName = k => (k === 0 ? nm('karana', 10) : k >= 57 ? nm('karana', k - 50) : nm('karana', (k - 1) % 7));
const weekday = (y, m, d) => Math.floor(ENG.jd(y, m, d, 12) + 1.5) % 7;
const EXALT = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6 };
const OWN = { Su: [4], Mo: [3], Ma: [0, 7], Me: [2, 5], Ju: [8, 11], Ve: [1, 6], Sa: [9, 10] };
function dignity(k, s) {
  if (!(k in EXALT)) return null;
  if (EXALT[k] === s) return 'exalt';
  if ((EXALT[k] + 6) % 12 === s) return 'debil';
  if (OWN[k].includes(s)) return 'own';
  return null;
}
function nearBoundary(k, lon) {
  const tol = (k === 'Su' || k === 'Mo') ? 1 / 60 : 3 / 60;
  return [30, 40 / 3, 10 / 3].some(step => { const r = lon % step; return Math.min(r, step - r) < tol; });
}
function durText(days) {
  let y = Math.floor(days / 365.25), r = days - y * 365.25, m = Math.floor(r / 30.4375), d = Math.round(r - m * 30.4375);
  if (d >= 30) { d = 0; m++; } if (m >= 12) { m = 0; y++; }
  return num(`${y} ${t('y')} ${m} ${t('mo')} ${d} ${t('dd')}`);
}
const placeName = f => (f.place === 'custom' ? `${num(f.lat.toFixed(4))}°N, ${num(f.lon.toFixed(4))}°E` : (lang === 'or' ? PLACES[+f.place][2] : PLACES[+f.place][1]));
const tzLabel = tz => { const o = TZ.find(([v]) => Math.abs(+v - tz) < 1e-6); return o ? t(o[1]) : `UTC+${tz}`; };

/* ===== FORM ===== */
function fillPlaces(sel, withCustom) {
  const cur = sel.value; sel.innerHTML = '';
  for (const [g, label] of [['od', 'gOd'], ['in', 'gIn']]) {
    const og = document.createElement('optgroup'); og.label = t(label);
    PLACES.forEach((p, i) => { if (p[0] === g) { const o = document.createElement('option'); o.value = i; o.textContent = lang === 'or' ? p[2] : p[1]; og.appendChild(o); } });
    sel.appendChild(og);
  }
  if (withCustom) { const oc = document.createElement('option'); oc.value = 'custom'; oc.textContent = t('custom'); sel.appendChild(oc); }
  sel.value = cur || '0';
}
function fillTz(sel) {
  const cur = sel.value; sel.innerHTML = '';
  TZ.forEach(([v, k]) => { const o = document.createElement('option'); o.value = v; o.textContent = t(k); sel.appendChild(o); });
  sel.value = cur || '5.5';
}
function applyText() {
  document.documentElement.lang = lang === 'or' ? 'or' : 'en';
  document.body.classList.toggle('or', lang === 'or');
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $('lnEn').setAttribute('aria-pressed', lang === 'en'); $('lnOr').setAttribute('aria-pressed', lang === 'or');
  fillPlaces($('fPlace'), true); fillTz($('fTz'));
  document.querySelectorAll('select.mPlace').forEach(el => fillPlaces(el, false));
  document.querySelectorAll('select.mTz').forEach(fillTz);
  const nd = $('fNode'); nd.innerHTML = '';
  [['mean', 'nodeMean'], ['true', 'nodeTrue']].forEach(([v, k]) => { const o = document.createElement('option'); o.value = v; o.textContent = t(k); nd.appendChild(o); });
  nd.value = nodeMode;
}
function readForm() {
  const [y, m, d] = ($('fDate').value || '').split('-').map(Number);
  const tp = ($('fTime').value || '').split(':').map(Number);
  const lat = parseFloat($('fLat').value), lon = parseFloat($('fLon').value), tz = parseFloat($('fTz').value);
  if (!y || !m || !d || tp.length < 2 || isNaN(tp[0]) || isNaN(lat) || isNaN(lon) || Math.abs(lat) > 66) return null;
  const h = tp[0] + tp[1] / 60 + (tp[2] || 0) / 3600;
  return { name: $('fName').value.trim(), y, m, d, h, lat, lon, tz, place: $('fPlace').value, jdUT: ENG.jd(y, m, d, h) - tz / 24 };
}
function suggestTz(auto) {
  const [y, m, d] = ($('fDate').value || '').split('-').map(Number);
  const note = $('tzNote'); note.hidden = true;
  if (!y) return;
  const v = y * 10000 + m * 100 + d;
  const war = (v >= 19411001 && v < 19420515) || (v >= 19420901 && v < 19451015);
  if (war) { if (auto) $('fTz').value = '6.5'; note.textContent = t('warNote'); note.hidden = false; }
  else if (v < 19480101) { note.textContent = t('oldNote'); note.hidden = false; }
  else if (auto && $('fTz').value === '6.5') $('fTz').value = '5.5';
}

/* ===== COMPUTE ===== */
function compute(f) {
  const K = ENG.kundli(f.jdUT, f.lat, f.lon, nodeMode === 'true');
  const P = Object.fromEntries(K.planets.map(p => [p.k, p]));
  const ascS = Math.floor(K.asc / 30), asc9 = Math.floor(K.asc / (10 / 3)) % 12;
  const ps = ENG.pState(f.jdUT);
  const rs = ENG.sunRiseSet(f.y, f.m, f.d, f.tz, f.lat, f.lon);
  let wd = weekday(f.y, f.m, f.d);
  if (rs.rise && f.jdUT < rs.rise) wd = (wd + 6) % 7; // the Hindu day begins at sunrise
  const bySign1 = Array.from({ length: 12 }, () => []), bySign9 = Array.from({ length: 12 }, () => []);
  K.planets.forEach(p => { bySign1[Math.floor(p.lon / 30)].push(p); bySign9[Math.floor(p.lon / (10 / 3)) % 12].push(p); });
  const D = ENG.dasha(P.Mo.lon, f.jdUT);
  const nowJ = Date.now() / 86400000 + 2440587.5;
  const curMD = D.list.find(md => nowJ >= md.start && nowJ < md.end);
  const curAD = curMD && curMD.sub.find(a => nowJ >= a.start && nowJ < a.end);
  const ends = {}; ['tithi', 'nak', 'yoga', 'karana'].forEach(k => { ends[k] = ENG.endOf(f.jdUT, k); });
  const rows = [{ k: 'La', lon: K.asc, retro: false }].concat(K.planets).map(p => {
    const s = Math.floor(p.lon / 30);
    return { ...p, sign: s, nak: Math.floor(p.lon / ENG.NAK), pada: Math.floor((p.lon % ENG.NAK) / (ENG.NAK / 4)) + 1,
      lord: ENG.dasha(p.lon, 0).nakLord, house: ((s - ascS + 12) % 12) + 1,
      showRetro: p.retro && p.k !== 'Ra' && p.k !== 'Ke', dig: dignity(p.k, s), near: p.k !== 'La' && nearBoundary(p.k, p.lon) };
  });
  return { f, K, P, ascS, asc9, ps, pk: ps.tithi < 15 ? 0 : 1, rs, wd, bySign1, bySign9, D, nowJ, curMD, curAD, ends, rows,
    span: ENG.lagnaSpan(f.jdUT, f.lat, f.lon), birthDay: local(f.jdUT, f.tz),
    moonNak: Math.floor(P.Mo.lon / ENG.NAK), moonPada: Math.floor((P.Mo.lon % ENG.NAK) / (ENG.NAK / 4)) + 1 };
}

/* ===== CHARTS ===== */
// East Indian (Odia) chart: signs fixed, Aries top-centre, running anticlockwise
const EAST = [
  { poly: [[100,0],[200,0],[200,100],[100,100]], c: [150, 50], n: [150, 12] },
  { poly: [[0,0],[100,0],[100,100]], c: [68, 30], n: [92, 12] },
  { poly: [[0,0],[0,100],[100,100]], c: [30, 70], n: [12, 92] },
  { poly: [[0,100],[100,100],[100,200],[0,200]], c: [50, 150], n: [14, 150] },
  { poly: [[0,200],[100,200],[0,300]], c: [30, 230], n: [12, 212] },
  { poly: [[100,200],[100,300],[0,300]], c: [68, 272], n: [92, 292] },
  { poly: [[100,200],[200,200],[200,300],[100,300]], c: [150, 250], n: [150, 294] },
  { poly: [[200,200],[200,300],[300,300]], c: [232, 272], n: [208, 292] },
  { poly: [[200,200],[300,200],[300,300]], c: [270, 230], n: [286, 212] },
  { poly: [[200,100],[300,100],[300,200],[200,200]], c: [250, 150], n: [285, 150] },
  { poly: [[300,0],[300,100],[200,100]], c: [270, 70], n: [286, 92] },
  { poly: [[200,0],[300,0],[200,100]], c: [232, 30], n: [208, 12] }
];
// North Indian chart: houses fixed, house 1 at top
const NORTH = [
  { poly: [[150,0],[225,75],[150,150],[75,75]], c: [150, 72], n: [150, 136] },
  { poly: [[0,0],[150,0],[75,75]], c: [75, 26], n: [75, 64] },
  { poly: [[0,0],[75,75],[0,150]], c: [26, 75], n: [64, 78] },
  { poly: [[0,150],[75,75],[150,150],[75,225]], c: [72, 150], n: [136, 154] },
  { poly: [[0,150],[75,225],[0,300]], c: [26, 225], n: [64, 228] },
  { poly: [[0,300],[75,225],[150,300]], c: [75, 274], n: [75, 240] },
  { poly: [[150,150],[225,225],[150,300],[75,225]], c: [150, 228], n: [150, 168] },
  { poly: [[150,300],[225,225],[300,300]], c: [225, 274], n: [225, 240] },
  { poly: [[300,150],[225,225],[300,300]], c: [274, 225], n: [236, 228] },
  { poly: [[150,150],[225,75],[300,150],[225,225]], c: [228, 150], n: [164, 154] },
  { poly: [[300,0],[300,150],[225,75]], c: [274, 75], n: [236, 78] },
  { poly: [[150,0],[300,0],[225,75]], c: [225, 26], n: [225, 64] }
];
// Device-independent chart description, drawn as SVG on screen and on canvas in the PDF
function chartModel(bySign, lagnaSign, centerLabel) {
  const ab = N.ab[LI()], laTxt = lang === 'or' ? 'ଲ' : 'La', Rm = lang === 'or' ? 'ବ' : 'R';
  const itemsFor = s => {
    const arr = s === lagnaSign ? [{ txt: laTxt, retro: false }] : [];
    for (const p of bySign[s]) { const r = p.retro && p.k !== 'Ra' && p.k !== 'Ke'; arr.push({ txt: ab[ENG.KEYS.indexOf(p.k)] + (r ? Rm : ''), retro: r }); }
    return arr;
  };
  const cells = style === 'east'
    ? EAST.map((h, s) => ({ poly: h.poly, lagna: s === lagnaSign, num: [h.n[0], h.n[1], num(s + 1)], c: h.c, items: itemsFor(s) }))
    : NORTH.map((h, house) => { const s = (lagnaSign + house) % 12; return { poly: h.poly, lagna: house === 0, num: [h.n[0], h.n[1], num(s + 1)], c: h.c, items: itemsFor(s) }; });
  const center = style === 'east' ? { rect: [100, 100, 100, 100], lines: [centerLabel, t('lagna'), nm('sign', lagnaSign)] } : null;
  return { cells, center };
}
const rowsOf = items => { const rows = []; for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2)); return rows; };
function chartSVG(model, label) {
  let body = '';
  for (const c of model.cells) {
    body += `<polygon class="cell${c.lagna ? ' lg' : ''}" points="${c.poly.map(p => p.join(',')).join(' ')}"/>`;
    body += `<text class="num" x="${c.num[0]}" y="${c.num[1] + 3}" text-anchor="middle">${c.num[2]}</text>`;
    const rows = rowsOf(c.items), y0 = c.c[1] - ((rows.length - 1) * 13) / 2 + 4;
    rows.forEach((row, r) => { body += `<text x="${c.c[0]}" y="${y0 + r * 13}" text-anchor="middle">${row.map(it => `<tspan class="pl${it.retro ? ' r' : ''}">${esc(it.txt)}</tspan>`).join(' ')}</text>`; });
  }
  if (model.center) {
    const [x, y, w, h] = model.center.rect, L = model.center.lines;
    body += `<rect class="cell" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    body += `<text class="ctr" x="150" y="140" text-anchor="middle">${esc(L[0])}</text><text class="ctrb" x="150" y="160" text-anchor="middle">${esc(L[1])}</text><text class="ctr" x="150" y="176" text-anchor="middle">${esc(L[2])}</text>`;
  }
  return `<svg viewBox="-2 -2 304 304" role="img" aria-label="${esc(label)}">${body}</svg>`;
}

/* ===== KUNDLI VIEW ===== */
function renderK() {
  const f = readForm(), out = $('outK');
  if (!f) { R = null; out.innerHTML = `<div class="panel"><p class="note warn">${t('invalid')}</p></div>`; return; }
  R = compute(f);
  const { K, P, ascS, ps, pk, rs, wd, D, rows, birthDay } = R;
  const tz = f.tz;
  const chips = r => (r.showRetro ? `<span class="chip r">${t('retro')}</span>` : '') + (r.dig ? `<span class="chip ${r.dig === 'exalt' ? 'ex' : r.dig === 'debil' ? 'db' : 'ow'}">${t(r.dig)}</span>` : '') +
    (r.near ? `<span class="chip nb" title="${esc(t('nearTip'))}">${t('near')}</span>` : '');
  const trows = rows.map(r => `<tr><td><strong>${r.k === 'La' ? t('lagna') : plName(r.k)}</strong></td><td title="${N.signW[r.sign]}">${nm('sign', r.sign)}</td><td class="d">${dms(r.lon % 30)}</td>
      <td>${nm('nak', r.nak)} <span class="note" style="display:inline">${num(r.pada)}</span></td><td>${plName(r.lord)}</td><td class="d">${num(r.house)}</td><td>${chips(r)}</td></tr>`).join('');
  const dDate = j => fmtDate(local(j, tz));
  let dh = `<div class="dhead"><span>${t('mahadasha')}</span><span>${t('from')}</span><span>${t('to')}</span></div>`;
  D.list.forEach((md, i) => {
    const isNow = md === R.curMD;
    const sub = md.sub.map(a => { const c = a === R.curAD ? 'now' : ''; return `<span class="${c}">${plName(md.lord)} / ${plName(a.lord)}</span><span class="${c}">${dDate(a.start)}</span><span class="${c}">${dDate(a.end)}</span>`; }).join('');
    dh += `<details class="${isNow ? 'now' : ''}" ${isNow ? 'open' : ''}><summary><span class="lord">${plName(md.lord)}</span><span>${i === 0 ? dDate(f.jdUT) : dDate(md.start)}</span><span>${dDate(md.end)}</span></summary><div class="ad">${sub}</div></details>`;
  });
  const span = `${t('span')} ${fmtTime(local(R.span[0], tz))} ${t('spanTo')} ${fmtTime(local(R.span[1], tz))} ${t('spanEnd')}`.trim();
  const m1 = chartModel(R.bySign1, ascS, t('center1')), m9 = chartModel(R.bySign9, R.asc9, t('center9'));
  out.innerHTML = `
  <section class="facts">
    <div class="fact"><div class="k">${t('lagna')}</div><div class="v">${nm('sign', ascS)}</div><div class="s">${dms(K.asc % 30)}</div><div class="s">${span}</div></div>
    <div class="fact"><div class="k">${t('rashi')}</div><div class="v">${nm('sign', Math.floor(P.Mo.lon / 30))}</div><div class="s">${t('sunSign')}: ${nm('sign', Math.floor(P.Su.lon / 30))}</div></div>
    <div class="fact"><div class="k">${t('nak')}</div><div class="v">${nm('nak', R.moonNak)}</div><div class="s">${t('pada')} ${num(R.moonPada)}</div></div>
    <div class="fact"><div class="k">${t('tithi')}</div><div class="v">${tithiName(ps.tithi)}</div><div class="s">${nm('paksha', pk)} ${t('paksha').toLowerCase()}</div></div>
  </section>
  <section class="panel">
    <div class="chead"><h2>${t('charts')}</h2>
      <div class="seg" role="group"><button type="button" id="stE" aria-pressed="${style === 'east'}">${t('east')}</button><button type="button" id="stN" aria-pressed="${style === 'north'}">${t('north')}</button></div></div>
    <p class="note" style="margin:-.3rem 0 .8rem">${f.name ? esc(f.name) + ' · ' : ''}${fmtDate(birthDay)} · ${fmtTime(birthDay)} · ${esc(placeName(f))}</p>
    <div class="charts">
      <div class="chart"><h3>${t('d1')}</h3>${chartSVG(m1, t('d1'))}</div>
      <div class="chart"><h3>${t('d9')}</h3>${chartSVG(m9, t('d9'))}</div>
    </div>
  </section>
  <section class="panel"><h2>${t('planets')}</h2>
    <div class="tbl"><table><thead><tr><th>${t('graha')}</th><th>${t('rashi')}</th><th>${t('deg')}</th><th>${t('nak')} · ${t('pada')}</th><th>${t('lord')}</th><th>${t('house')}</th><th>${t('status')}</th></tr></thead><tbody>${trows}</tbody></table></div>
    <p class="note" style="margin-top:.6rem">${t('ayan')}: ${dms(K.ay)} · ${t('node')}: ${t(nodeMode === 'true' ? 'nodeTrue' : 'nodeMean')}</p>
  </section>
  <section class="panel"><h2>${t('dasha')}</h2>
    <p class="note" style="margin:-.3rem 0 .7rem">${t('balance')}: <strong>${plName(D.nakLord)}</strong> ${durText(D.balanceDays)}${R.curAD ? ` · ${t('running')}: <strong>${plName(R.curMD.lord)} / ${plName(R.curAD.lord)}</strong>` : ''}</p>
    ${dh}
  </section>
  <section class="panel"><h2>${t('bpan')}</h2>
    <dl class="dl">
      <dt>${t('vaara')}</dt><dd>${nm('vaara', wd)}</dd>
      <dt>${t('tithi')}</dt><dd>${nm('paksha', pk)} ${tithiName(ps.tithi)} <span class="t">· ${t('until')} ${fmtDT(R.ends.tithi, tz, birthDay)}</span></dd>
      <dt>${t('nak')}</dt><dd>${nm('nak', ps.nak)} <span class="t">· ${t('until')} ${fmtDT(R.ends.nak, tz, birthDay)}</span></dd>
      <dt>${t('yoga')}</dt><dd>${nm('yoga', ps.yoga)} <span class="t">· ${t('until')} ${fmtDT(R.ends.yoga, tz, birthDay)}</span></dd>
      <dt>${t('karana')}</dt><dd>${karanaName(ps.karana)} <span class="t">· ${t('until')} ${fmtDT(R.ends.karana, tz, birthDay)}</span></dd>
      <dt>${t('sunrise')}</dt><dd>${rs.rise ? fmtTime(local(rs.rise, tz)) : t('noRise')}</dd>
      <dt>${t('sunset')}</dt><dd>${rs.set ? fmtTime(local(rs.set, tz)) : t('noRise')}</dd>
    </dl>
  </section>
  <section class="about"><h2>${t('about')}</h2><p>${t('ab1')}</p><p>${t('ab2')}</p></section>`;
  R.read = HS.readings(R);
  out.querySelector('.about').insertAdjacentHTML('beforebegin', readingsHTML(R.read));
  $('stE').onclick = () => setStyle('east'); $('stN').onclick = () => setStyle('north');
}

/* ===== PANCHANG VIEW ===== */
function renderP() {
  const out = $('outP');
  const lat = parseFloat($('fLat').value), lon = parseFloat($('fLon').value), tz = parseFloat($('fTz').value);
  const [y, m, d] = ($('pDate').value || '').split('-').map(Number);
  if (!y || isNaN(lat) || isNaN(lon)) { out.innerHTML = `<div class="panel"><p class="note warn">${t('invalid')}</p></div>`; return; }
  const rs = ENG.sunRiseSet(y, m, d, tz, lat, lon);
  const j = rs.rise || (ENG.jd(y, m, d, 6) - tz / 24);
  const ps = ENG.pState(j), pk = ps.tithi < 15 ? 0 : 1, day = { y, m, d };
  const place = placeName({ place: $('fPlace').value, lat, lon });
  const e = k => fmtDT(ENG.endOf(j, k), tz, day);
  out.innerHTML = `
  <section class="facts">
    <div class="fact"><div class="k">${t('vaara')}</div><div class="v">${nm('vaara', weekday(y, m, d))}</div><div class="s">${fmtDate(day)}</div></div>
    <div class="fact"><div class="k">${t('tithi')}</div><div class="v">${tithiName(ps.tithi)}</div><div class="s">${nm('paksha', pk)} ${t('paksha').toLowerCase()}</div></div>
    <div class="fact"><div class="k">${t('nak')}</div><div class="v">${nm('nak', ps.nak)}</div><div class="s">${t('moonRashi')}: ${nm('sign', ps.moonSign)}</div></div>
    <div class="fact"><div class="k">${t('solar')}</div><div class="v">${nm('month', ps.sunSign)}</div><div class="s">${t('sunSign')}: ${nm('sign', ps.sunSign)}</div></div>
  </section>
  <section class="panel"><h2>${t('pTitle')} · ${esc(place)}</h2>
    <p class="note" style="margin:-.3rem 0 .8rem">${t('pAt')}</p>
    <dl class="dl">
      <dt>${t('sunrise')}</dt><dd>${rs.rise ? fmtTime(local(rs.rise, tz)) : t('noRise')}</dd>
      <dt>${t('sunset')}</dt><dd>${rs.set ? fmtTime(local(rs.set, tz)) : t('noRise')}</dd>
      <dt>${t('tithi')}</dt><dd>${nm('paksha', pk)} ${tithiName(ps.tithi)} <span class="t">· ${t('until')} ${e('tithi')}</span></dd>
      <dt>${t('nak')}</dt><dd>${nm('nak', ps.nak)} <span class="t">· ${t('until')} ${e('nak')}</span></dd>
      <dt>${t('yoga')}</dt><dd>${nm('yoga', ps.yoga)} <span class="t">· ${t('until')} ${e('yoga')}</span></dd>
      <dt>${t('karana')}</dt><dd>${karanaName(ps.karana)} <span class="t">· ${t('until')} ${e('karana')}</span></dd>
      <dt>${t('ayan')}</dt><dd>${dms(ENG.ayanamsa(ENG.tt(j)))}</dd>
    </dl>
  </section>
  <section class="about"><h2>${t('about')}</h2><p>${t('ab1')}</p><p>${t('ab2')}</p></section>`;
}

/* ===== HOROSCOPE VIEWS ===== */
function readingsHTML(rd) {
  const blk = (o) => `<div><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p></div>`;
  return `<section class="panel reading"><h2>${t('readings')}</h2>
    ${blk(rd.lagna)}${blk(rd.moon)}${blk(rd.nak)}
    <div><h3>${t('yogas')}</h3><div class="yogas">${rd.yogas.map(y => `<div class="yoga ${y.kind}"><strong>${esc(y.name)}</strong>${esc(y.text)}</div>`).join('')}</div></div>
    <div><h3>${t('planetsHouses')}</h3><ul class="plist">${rd.planets.map(p => `<li><strong>${plName(p.k)}</strong> · ${esc(p.text)}</li>`).join('')}</ul></div>
    ${rd.dasha ? `<div><h3>${t('dashaNow')}</h3><p><strong>${esc(rd.dasha.title)}</strong></p><p>${esc(rd.dasha.text)}</p></div>` : ''}
    <div><h3>${t('sadeSati')}</h3><p>${esc(rd.sade.text)}</p></div>
    <p class="disclaim">${t('disclaimer')}</p>
  </section>`;
}
const starHTML = n => `<span class="stars" aria-label="${n}/5">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></span>`;
function renderR() {
  const out = $('outR');
  const lat = parseFloat($('fLat').value), lon = parseFloat($('fLon').value), tz = parseFloat($('fTz').value);
  const [y, m, d] = ($('rDate').value || '').split('-').map(Number);
  if (!y || isNaN(lat) || isNaN(lon)) { out.innerHTML = `<div class="panel"><p class="note warn">${t('invalid')}</p></div>`; return; }
  const rf = HS.rashifal(y, m, d, tz, lat, lon, R ? R.moonNak : null);
  const mine = R ? Math.floor(R.P.Mo.lon / 30) : null;
  const order = mine == null ? rf.items : [rf.items[mine], ...rf.items.filter(i => i.sign !== mine)];
  const card = it => `<article class="rcard${it.sign === mine ? ' mine' : ''}">
      ${it.sign === mine ? `<span class="mine-tag">${t('yourRashi')}</span>` : ''}
      <h3>${nm('sign', it.sign)} <small>${N.signW[it.sign]}</small></h3>
      ${starHTML(it.stars)}
      <p>${esc(it.text)}</p>
      <p class="yr"><strong>${t('yearAhead')}:</strong> ${esc(it.jup)} ${esc(it.sat)}</p>
    </article>`;
  out.innerHTML = `
  <section class="panel"><h2>${fill(t('rTitle'), { d: fmtDate({ y, m, d }) })}</h2>
    <p class="note">${fill(t('moonToday'), { s: nm('sign', rf.moonS), n: nm('nak', rf.moonNak) })}${rf.move ? ' ' + esc(rf.move) : ''}</p>
    ${rf.personal ? `<p style="margin:.6rem 0 0"><strong>${t('yourDay')}${R.f.name ? ' (' + esc(R.f.name) + ')' : ''}:</strong> ${esc(rf.personal.text)}</p>` : ''}
  </section>
  <div class="rcards">${order.map(card).join('')}</div>
  <p class="disclaim">${t('rBasis')} ${t('disclaimer')}</p>`;
}
let MR = null;
function personFields(fs, p) {
  fs.insertAdjacentHTML('beforeend', `
    <label><span data-t="name"></span><input id="${p}Name" type="text" autocomplete="off"></label>
    <div class="row2">
      <label><span data-t="date"></span><input id="${p}Date" type="date" min="1800-01-01" max="2100-12-31" required></label>
      <label><span data-t="time"></span><input id="${p}Time" type="time" step="1" required></label>
    </div>
    <label><span data-t="place"></span><select id="${p}Place" class="mPlace"></select></label>
    <label><span data-t="tz"></span><select id="${p}Tz" class="mTz"></select></label>`);
}
function readPerson(p) {
  const [y, m, d] = ($(p + 'Date').value || '').split('-').map(Number);
  const tp = ($(p + 'Time').value || '').split(':').map(Number);
  if (!y || tp.length < 2 || isNaN(tp[0])) return null;
  const h = tp[0] + tp[1] / 60 + (tp[2] || 0) / 3600, tz = parseFloat($(p + 'Tz').value), pl = PLACES[+$(p + 'Place').value];
  return { name: $(p + 'Name').value.trim(), y, m, d, h, tz, place: +$(p + 'Place').value, lat: pl[3], lon: pl[4], jdUT: ENG.jd(y, m, d, h) - tz / 24 };
}
const personLine = pi => { const c = local(pi.jdUT, pi.tz); return `${fmtDate(c)} · ${fmtTime(c)} · ${lang === 'or' ? PLACES[pi.place][2] : PLACES[pi.place][1]}`; };
function renderM() {
  const out = $('outM'), b = readPerson('b'), g = readPerson('g');
  if (!b || !g) { MR = null; out.innerHTML = `<div class="panel"><p class="note warn">${t('invalidMatch')}</p></div>`; return; }
  const r = HS.match(b, g);
  MR = { ...r, inB: b, inG: g };
  const pct = Math.round(r.total / 36 * 100);
  const who = (P, pi, label) => `<div class="fact"><div class="k">${label}</div><div class="v">${esc(pi.name || '—')}</div>
      <div class="s">${personLine(pi)}</div><div class="s">${nm('nak', P.nak)} ${num(P.pada)} · ${nm('sign', P.sign)}</div>
      <div class="s">${P.manglik ? t('manglikYes') : t('manglikNo')}</div></div>`;
  out.innerHTML = `
  <section class="panel"><h2>${t('matchTitle')}</h2>
    <div class="score"><span class="big">${num(r.total)}</span><span class="of">${t('outOf')}</span><strong>${esc(r.verdict)}</strong>
      <div class="meter"><span style="width:${pct}%"></span></div></div>
  </section>
  <section class="facts" style="grid-template-columns:repeat(2,minmax(0,1fr))">${who(r.B, b, t('boy'))}${who(r.G, g, t('girl'))}</section>
  <section class="panel"><div class="tbl"><table>
    <thead><tr><th>${t('koota')}</th><th>${t('area')}</th><th>${t('boy')}</th><th>${t('girl')}</th><th>${t('points')}</th></tr></thead>
    <tbody>${r.rows.map(x => `<tr><td><strong>${esc(x.name)}</strong></td><td>${esc(x.area)}</td><td>${esc(x.boy)}</td><td>${esc(x.girl)}</td><td class="pts${x.pts === 0 ? ' zero' : ''}">${num(x.pts)} / ${num(x.max)}</td></tr>`).join('')}</tbody>
  </table></div></section>
  <section class="panel"><h2>${t('notes')}</h2><ul class="plist">${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    <p class="disclaim" style="margin-top:.6rem">${t('matchNote')}</p></section>`;
}

/* ===== PDF REPORT ===== */
// The report is drawn on canvas so the browser shapes Odia conjuncts correctly,
// then each page is embedded as a JPEG in a minimal PDF written here.
const PW = 1240, PH = 1754, MX = 72; // A4 at 150 dpi
const PC = { ink: '#1b2140', muted: '#585e78', line: '#d8dae4', accent: '#a86d08', soft: '#f5e6c2', alert: '#a8322a', good: '#2b6a4c', warn: '#8a5a00', band: '#1b2140', bandFg: '#f3e9cf', turmeric: '#e5b04a', paper: '#ffffff', tint: '#f6f6f9' };
const FB = '"Inter","Noto Sans Oriya",sans-serif', FD = '"Fraunces","Noto Serif Oriya",Georgia,serif', FM = '"IBM Plex Mono","Noto Sans Oriya",monospace';
async function fontsReady() {
  const specs = ['400 20px Inter', '600 20px Inter', '400 20px "Noto Sans Oriya"', '600 20px "Noto Sans Oriya"', '650 20px Fraunces', '650 20px "Noto Serif Oriya"', '400 20px "IBM Plex Mono"'];
  await Promise.all(specs.map(s => document.fonts.load(s, s.includes('Oriya') ? 'ଓଡ଼ିଆ କୁଣ୍ଡଳୀ' : 'Aa1').catch(() => null)));
  try { await document.fonts.ready; } catch (e) {}
}
function newPage() {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH;
  const x = c.getContext('2d'); x.fillStyle = PC.paper; x.fillRect(0, 0, PW, PH); x.textBaseline = 'alphabetic';
  return { c, x };
}
function txt(x, s, px, py, font, color, align) { x.font = font; x.fillStyle = color || PC.ink; x.textAlign = align || 'left'; x.fillText(s, px, py); }
function fit(x, s, maxW, weight, size, fam) { let z = size; x.font = `${weight} ${z}px ${fam}`; while (z > 10 && x.measureText(s).width > maxW) { z -= 1; x.font = `${weight} ${z}px ${fam}`; } return `${weight} ${z}px ${fam}`; }
function wrap(x, s, px, py, maxW, lh, font, color) {
  x.font = font; x.fillStyle = color; x.textAlign = 'left';
  const words = s.split(' '); let line = '', y = py;
  for (const w of words) { const test = line ? line + ' ' + w : w; if (x.measureText(test).width > maxW && line) { x.fillText(line, px, y); line = w; y += lh; } else line = test; }
  if (line) { x.fillText(line, px, y); y += lh; }
  return y;
}
function header(x, sub, title) {
  x.fillStyle = PC.band; x.fillRect(0, 0, PW, 150);
  txt(x, title || t('patrika'), MX, 82, `650 46px ${FD}`, PC.bandFg);
  txt(x, sub, MX, 122, `400 20px ${FB}`, '#cfc8b4');
  x.fillStyle = PC.turmeric; x.fillRect(0, 150, PW, 14);
  x.fillStyle = PC.band;
  for (let i = 0; i < PW; i += 14) { x.beginPath(); x.moveTo(i, 150); x.lineTo(i + 7, 157); x.lineTo(i + 14, 150); x.fill(); }
}
function footer(x, pageNo, total) {
  const now = local(Date.now() / 86400000 + 2440587.5, 5.5);
  txt(x, `${t('title')} · ${t('generated')} ${fmtDate(now)}`, MX, PH - 64, `400 17px ${FB}`, PC.muted);
  txt(x, `${t('page')} ${num(pageNo)} ${t('of')} ${num(total)}`, PW - MX, PH - 64, `400 17px ${FB}`, PC.muted, 'right');
}
function sectionTitle(x, s, py) { txt(x, s, MX, py, `650 28px ${FD}`, PC.ink); return py + 18; }
function drawChart(x, model, ox, oy, size, title) {
  txt(x, title, ox, oy - 14, `600 20px ${FB}`, PC.muted);
  const k = size / 300;
  x.save(); x.translate(ox, oy); x.scale(k, k); x.lineJoin = 'round';
  const poly = pts => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); };
  for (const c of model.cells) { poly(c.poly); x.fillStyle = c.lagna ? PC.soft : PC.paper; x.fill(); x.strokeStyle = PC.ink; x.lineWidth = 1.2; x.stroke(); }
  if (model.center) { const [rx, ry, rw, rh] = model.center.rect; x.fillStyle = PC.paper; x.fillRect(rx, ry, rw, rh); x.strokeRect(rx, ry, rw, rh); }
  x.textAlign = 'center';
  for (const c of model.cells) {
    x.font = `500 9.5px ${FM}`; x.fillStyle = PC.muted; x.fillText(c.num[2], c.num[0], c.num[1] + 3);
    const rows = rowsOf(c.items), y0 = c.c[1] - ((rows.length - 1) * 13) / 2 + 4;
    rows.forEach((row, r) => {
      x.font = `600 11.5px ${FB}`;
      const parts = row.map(it => it.txt), widths = parts.map(p => x.measureText(p).width), gap = 4;
      let cx = c.c[0] - (widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1)) / 2;
      row.forEach((it, i) => { x.fillStyle = it.retro ? PC.alert : PC.ink; x.textAlign = 'left'; x.fillText(it.txt, cx, y0 + r * 13); cx += widths[i] + gap; });
    });
  }
  if (model.center) {
    const L = model.center.lines; x.textAlign = 'center';
    x.font = `500 10px ${FB}`; x.fillStyle = PC.muted; x.fillText(L[0], 150, 140);
    x.font = `650 13px ${FD}`; x.fillStyle = PC.ink; x.fillText(L[1], 150, 160);
    x.font = `500 10px ${FB}`; x.fillStyle = PC.muted; x.fillText(L[2], 150, 176);
  }
  x.restore();
}
function drawPage1(R) {
  const { c, x } = newPage(), f = R.f, tz = f.tz;
  header(x, t('title'));
  let y = 225;
  txt(x, f.name || t('birthDetails'), MX, y, fit(x, f.name || t('birthDetails'), PW - 2 * MX, 650, 40, FD), PC.ink);
  y += 42;
  const line1 = `${fmtDate(R.birthDay)} · ${fmtTime(R.birthDay)} · ${tzLabel(tz)} · ${nm('vaara', R.wd)}`;
  txt(x, line1, MX, y, fit(x, line1, PW - 2 * MX, 400, 22, FB), PC.muted); y += 32;
  const line2 = `${placeName(f)} · ${num(f.lat.toFixed(4))}°N ${num(f.lon.toFixed(4))}°E`;
  txt(x, line2, MX, y, fit(x, line2, PW - 2 * MX, 400, 22, FB), PC.muted); y += 34;
  // facts grid
  const facts = [
    [t('lagna'), nm('sign', R.ascS), dms(R.K.asc % 30)], [t('rashi'), nm('sign', Math.floor(R.P.Mo.lon / 30)), `${t('sunSign')}: ${nm('sign', Math.floor(R.P.Su.lon / 30))}`],
    [t('nak'), nm('nak', R.moonNak), `${t('pada')} ${num(R.moonPada)}`], [t('tithi'), tithiName(R.ps.tithi), `${nm('paksha', R.pk)} ${t('paksha').toLowerCase()}`],
    [t('yoga'), nm('yoga', R.ps.yoga), ''], [t('karana'), karanaName(R.ps.karana), ''],
    [t('sunrise'), R.rs.rise ? fmtTime(local(R.rs.rise, tz)) : '—', `${t('sunset')}: ${R.rs.set ? fmtTime(local(R.rs.set, tz)) : '—'}`], [t('ayan'), dms(R.K.ay), t(nodeMode === 'true' ? 'nodeTrue' : 'nodeMean')]
  ];
  const cw = (PW - 2 * MX) / 4, ch = 104;
  x.fillStyle = PC.tint; x.fillRect(MX, y, PW - 2 * MX, ch * 2);
  x.strokeStyle = PC.line; x.lineWidth = 1.5; x.strokeRect(MX, y, PW - 2 * MX, ch * 2);
  facts.forEach((fa, i) => {
    const cx = MX + (i % 4) * cw + 18, cy = y + Math.floor(i / 4) * ch;
    txt(x, fa[0], cx, cy + 30, `600 17px ${FB}`, PC.muted);
    txt(x, fa[1], cx, cy + 64, fit(x, fa[1], cw - 30, 650, 27, FD), PC.ink);
    if (fa[2]) txt(x, fa[2], cx, cy + 90, fit(x, fa[2], cw - 30, 400, 16, FB), PC.muted);
  });
  for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(MX + i * cw, y); x.lineTo(MX + i * cw, y + 2 * ch); x.stroke(); }
  x.beginPath(); x.moveTo(MX, y + ch); x.lineTo(PW - MX, y + ch); x.stroke();
  y += 2 * ch + 22;
  const spanTxt = `${t('span')} ${fmtTime(local(R.span[0], tz))} ${t('spanTo')} ${fmtTime(local(R.span[1], tz))} ${t('spanEnd')}`.trim();
  txt(x, spanTxt, MX, y, `400 17px ${FB}`, PC.muted); y += 56;
  // charts
  const size = 500, gap = PW - 2 * MX - 2 * size;
  drawChart(x, chartModel(R.bySign1, R.ascS, t('center1')), MX, y, size, `${t('d1')} · ${t(style === 'east' ? 'east' : 'north')}`);
  drawChart(x, chartModel(R.bySign9, R.asc9, t('center9')), MX + size + gap, y, size, t('d9'));
  y += size + 64;
  // planet table
  y = sectionTitle(x, t('planets'), y);
  const cols = [[t('graha'), 0], [t('rashi'), 150], [t('deg'), 290], [`${t('nak')} · ${t('pada')}`, 450], [t('lord'), 700], [t('house'), 830], [t('status'), 920]];
  y += 14;
  cols.forEach(([h, cx]) => txt(x, h, MX + cx, y, `600 16px ${FB}`, PC.muted)); y += 12;
  x.strokeStyle = PC.line; x.beginPath(); x.moveTo(MX, y); x.lineTo(PW - MX, y); x.stroke();
  const rh = 38;
  R.rows.forEach(r => {
    y += rh - 10;
    txt(x, r.k === 'La' ? t('lagna') : plName(r.k), MX, y, `600 19px ${FB}`, PC.ink);
    txt(x, nm('sign', r.sign), MX + 150, y, `400 19px ${FB}`, PC.ink);
    txt(x, dms(r.lon % 30), MX + 290, y, `400 18px ${FM}`, PC.ink);
    const nk = `${nm('nak', r.nak)} ${num(r.pada)}`; txt(x, nk, MX + 450, y, fit(x, nk, 240, 400, 19, FB), PC.ink);
    txt(x, plName(r.lord), MX + 700, y, `400 19px ${FB}`, PC.ink);
    txt(x, num(r.house), MX + 830, y, `400 18px ${FM}`, PC.ink);
    let sx = MX + 920;
    const st = [];
    if (r.showRetro) st.push([t('retro'), PC.alert]);
    if (r.dig) st.push([t(r.dig), r.dig === 'exalt' ? PC.good : r.dig === 'debil' ? PC.alert : PC.accent]);
    if (r.near) st.push([t('near'), PC.warn]);
    st.forEach(([s, col]) => { x.font = `600 15px ${FB}`; txt(x, s, sx, y, `600 15px ${FB}`, col); sx += x.measureText(s).width + 14; });
    y += 10; x.strokeStyle = PC.line; x.beginPath(); x.moveTo(MX, y); x.lineTo(PW - MX, y); x.stroke();
  });
  return c;
}
function drawPage2(R) {
  const { c, x } = newPage(), f = R.f, tz = f.tz;
  header(x, `${f.name ? f.name + ' · ' : ''}${fmtDate(R.birthDay)} · ${fmtTime(R.birthDay)} · ${placeName(f)}`);
  let y = 230;
  y = sectionTitle(x, t('dasha'), y) + 16;
  const bal = `${t('balance')}: ${plName(R.D.nakLord)} ${durText(R.D.balanceDays)}${R.curAD ? ` · ${t('running')}: ${plName(R.curMD.lord)} / ${plName(R.curAD.lord)}` : ''}`;
  txt(x, bal, MX, y, fit(x, bal, PW - 2 * MX, 400, 19, FB), PC.muted); y += 28;
  const bw = (PW - 2 * MX - 2 * 24) / 3, bh = 292, dd = j => fmtDate(local(j, tz));
  R.D.list.slice(0, 9).forEach((md, i) => {
    const bx = MX + (i % 3) * (bw + 24), by = y + Math.floor(i / 3) * (bh + 20), isNow = md === R.curMD;
    x.fillStyle = isNow ? PC.soft : PC.tint; x.fillRect(bx, by, bw, bh);
    txt(x, plName(md.lord), bx + 16, by + 34, `650 24px ${FD}`, PC.ink);
    const rng = `${dd(i === 0 ? f.jdUT : md.start)} – ${dd(md.end)}`;
    txt(x, rng, bx + bw - 16, by + 34, fit(x, rng, bw - 150, 400, 16, FB), PC.muted, 'right');
    md.sub.forEach((a, j) => {
      const ly = by + 66 + j * 24.5, cur = a === R.curAD;
      const col = cur ? PC.accent : (a.end < f.jdUT ? '#9a9db0' : PC.ink), w = cur ? 600 : 400;
      txt(x, plName(a.lord), bx + 16, ly, `${w} 16px ${FB}`, col);
      txt(x, `${dd(a.start)} – ${dd(a.end)}`, bx + bw - 16, ly, `${w} 15px ${FM}`, col, 'right');
    });
  });
  y += 3 * (bh + 20) + 30;
  y = sectionTitle(x, t('bpan'), y) + 20;
  const pan = [
    [t('vaara'), nm('vaara', R.wd)], [t('tithi'), `${nm('paksha', R.pk)} ${tithiName(R.ps.tithi)} · ${t('until')} ${fmtDT(R.ends.tithi, tz, R.birthDay)}`],
    [t('nak'), `${nm('nak', R.ps.nak)} · ${t('until')} ${fmtDT(R.ends.nak, tz, R.birthDay)}`], [t('yoga'), `${nm('yoga', R.ps.yoga)} · ${t('until')} ${fmtDT(R.ends.yoga, tz, R.birthDay)}`],
    [t('karana'), `${karanaName(R.ps.karana)} · ${t('until')} ${fmtDT(R.ends.karana, tz, R.birthDay)}`],
    [`${t('sunrise')} / ${t('sunset')}`, `${R.rs.rise ? fmtTime(local(R.rs.rise, tz)) : '—'} / ${R.rs.set ? fmtTime(local(R.rs.set, tz)) : '—'}`]
  ];
  const half = (PW - 2 * MX) / 2;
  pan.forEach((p, i) => {
    const px = MX + (i % 2) * half, py = y + Math.floor(i / 2) * 56;
    txt(x, p[0], px, py, `600 16px ${FB}`, PC.muted);
    txt(x, p[1], px, py + 26, fit(x, p[1], half - 30, 500, 19, FB), PC.ink);
  });
  y += 3 * 56 + 30;
  y = sectionTitle(x, t('about'), y) + 18;
  y = wrap(x, t('ab1'), MX, y, PW - 2 * MX, 25, `400 17px ${FB}`, PC.muted) + 6;
  wrap(x, t('ab2'), MX, y, PW - 2 * MX, 25, `400 17px ${FB}`, PC.muted);
  return c;
}
function lineList(x, s, maxW, font) {
  x.font = font; const words = s.split(' '), out = []; let line = '';
  for (const w of words) { const test = line ? line + ' ' + w : w; if (x.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test; }
  if (line) out.push(line);
  return out;
}
function drawReadings(R) {
  const rd = R.read, pages = [], W = PW - 2 * MX, sub = `${R.f.name ? R.f.name + ' · ' : ''}${fmtDate(R.birthDay)} · ${fmtTime(R.birthDay)} · ${placeName(R.f)}`;
  let x, y;
  const start = () => { const pg = newPage(); x = pg.x; header(x, sub); y = 230; pages.push(pg.c); };
  const need = h => { if (y + h > PH - 110) start(); };
  const para = (s, font, color, lh, gap) => { const ls = lineList(x, s, W, font); need(ls.length * lh); x.font = font; x.fillStyle = color; x.textAlign = 'left'; ls.forEach(l => { x.fillText(l, MX, y); y += lh; }); y += gap; };
  const heading = s => { need(110); y = sectionTitle(x, s, y) + 22; };
  const sub2 = s => { need(80); txt(x, s, MX, y, `600 21px ${FB}`, PC.ink); y += 30; };
  start();
  heading(t('readings'));
  [rd.lagna, rd.moon, rd.nak].forEach(o => { sub2(o.title); para(o.text, `400 19px ${FB}`, PC.ink, 28, 14); });
  heading(t('yogas'));
  rd.yogas.forEach(yg => { sub2(yg.name); para(yg.text, `400 18px ${FB}`, PC.ink, 27, 10); });
  heading(t('planetsHouses'));
  rd.planets.forEach(pl => para(`${plName(pl.k)} — ${pl.text}`, `400 18px ${FB}`, PC.ink, 27, 10));
  if (rd.dasha) { heading(t('dashaNow')); sub2(rd.dasha.title); para(rd.dasha.text, `400 18px ${FB}`, PC.ink, 27, 10); }
  heading(t('sadeSati')); para(rd.sade.text, `400 18px ${FB}`, PC.ink, 27, 18);
  para(t('disclaimer'), `400 16px ${FB}`, PC.muted, 24, 0);
  return pages;
}
function drawMatchPage(M) {
  const { c, x } = newPage(), W = PW - 2 * MX;
  header(x, `${M.inB.name || t('boy')} · ${M.inG.name || t('girl')}`, t('matchReport'));
  let y = 225;
  const half = (W - 24) / 2;
  [[M.B, M.inB, t('boy')], [M.G, M.inG, t('girl')]].forEach(([P, pi, label], i) => {
    const bx = MX + i * (half + 24);
    x.fillStyle = PC.tint; x.fillRect(bx, y, half, 190);
    txt(x, label, bx + 20, y + 34, `600 17px ${FB}`, PC.muted);
    txt(x, pi.name || '—', bx + 20, y + 72, fit(x, pi.name || '—', half - 40, 650, 30, FD), PC.ink);
    txt(x, personLine(pi), bx + 20, y + 106, fit(x, personLine(pi), half - 40, 400, 17, FB), PC.muted);
    const l2 = `${nm('nak', P.nak)} ${num(P.pada)} · ${nm('sign', P.sign)}`;
    txt(x, l2, bx + 20, y + 138, fit(x, l2, half - 40, 500, 19, FB), PC.ink);
    txt(x, P.manglik ? t('manglikYes') : t('manglikNo'), bx + 20, y + 170, `600 17px ${FB}`, P.manglik ? PC.alert : PC.good);
  });
  y += 250;
  txt(x, num(M.total), MX, y + 40, `650 84px ${FD}`, PC.ink);
  x.font = `650 84px ${FD}`; const tw = x.measureText(num(M.total)).width;
  txt(x, t('outOf'), MX + tw + 20, y + 4, `400 20px ${FB}`, PC.muted);
  txt(x, M.verdict, MX + tw + 20, y + 40, `650 30px ${FD}`, PC.accent);
  y += 72;
  x.fillStyle = PC.line; x.fillRect(MX, y, W, 14); x.fillStyle = PC.accent; x.fillRect(MX, y, W * M.total / 36, 14);
  y += 66;
  const cols = [[t('koota'), 0], [t('area'), 190], [t('boy'), 560], [t('girl'), 760], [t('points'), 960]];
  cols.forEach(([h, cx]) => txt(x, h, MX + cx, y, `600 16px ${FB}`, PC.muted)); y += 14;
  x.strokeStyle = PC.line; x.lineWidth = 1.5; x.beginPath(); x.moveTo(MX, y); x.lineTo(PW - MX, y); x.stroke();
  M.rows.forEach(r => {
    y += 40;
    txt(x, r.name, MX, y, `600 19px ${FB}`, PC.ink);
    txt(x, r.area, MX + 190, y, fit(x, r.area, 355, 400, 17, FB), PC.muted);
    txt(x, r.boy, MX + 560, y, fit(x, r.boy, 190, 400, 18, FB), PC.ink);
    txt(x, r.girl, MX + 760, y, fit(x, r.girl, 190, 400, 18, FB), PC.ink);
    txt(x, `${num(r.pts)} / ${num(r.max)}`, MX + 960, y, `500 19px ${FM}`, r.pts === 0 ? PC.alert : PC.ink);
    y += 14; x.beginPath(); x.moveTo(MX, y); x.lineTo(PW - MX, y); x.stroke();
  });
  y += 60;
  y = sectionTitle(x, t('notes'), y) + 22;
  M.notes.forEach(n => { y = wrap(x, '• ' + n, MX, y, W, 27, `400 18px ${FB}`, PC.ink) + 6; });
  y += 10;
  wrap(x, t('matchNote'), MX, y, W, 24, `400 16px ${FB}`, PC.muted);
  return [c];
}
function decorate(c, i, n) {
  const x = c.getContext('2d');
  x.strokeStyle = PC.turmeric; x.lineWidth = 4; x.strokeRect(26, 182, PW - 52, PH - 208);
  x.strokeStyle = PC.band; x.lineWidth = 1.2; x.strokeRect(36, 192, PW - 72, PH - 228);
  footer(x, i + 1, n);
}
const canvasJpeg = c => new Promise((res, rej) => c.toBlob(b => (b ? b.arrayBuffer().then(ab => res({ bytes: new Uint8Array(ab), w: c.width, h: c.height }), rej) : rej(new Error('toBlob'))), 'image/jpeg', 0.92));
function pdfFromJpegs(imgs, docTitle) {
  const pw = 595.28, ph = 841.89, enc = s => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
  const chunks = [], offs = []; let len = 0;
  const push = v => { const b = typeof v === 'string' ? enc(v) : v; chunks.push(b); len += b.length; };
  const obj = (id, fn) => { offs[id] = len; push(`${id} 0 obj\n`); fn(); push('\nendobj\n'); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const n = imgs.length;
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push(`<< /Type /Pages /Kids [${imgs.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] /Count ${n} >>`));
  imgs.forEach((im, i) => {
    const p = 3 + 3 * i, cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im${i} Do Q`;
    obj(p, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im${i} ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`));
    obj(p + 1, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    obj(p + 2, () => { push(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`); push(im.bytes); push('\nendstream'); });
  });
  const info = 3 + 3 * n, safe = docTitle.replace(/[^\x20-\x7e]/g, '').replace(/[()\\]/g, '');
  obj(info, () => push(`<< /Title (${safe}) /Producer (Rashirekha) >>`));
  const xref = len, size = info + 1;
  let xr = `xref\n0 ${size}\n0000000000 65535 f \n`;
  for (let i = 1; i < size; i++) xr += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  push(xr + `trailer\n<< /Size ${size} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(len); let o = 0; for (const ch of chunks) { out.set(ch, o); o += ch.length; }
  return out;
}
async function buildPdfBytes() {
  await fontsReady();
  return (await getReport()).bytes;
}
function pdfFilename() {
  const clean = s => (s || '').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 40);
  if (activeTab === 'M' && MR) return `Matching_${clean(MR.inB.name) || 'Groom'}_${clean(MR.inG.name) || 'Bride'}.pdf`;
  const f = R.f, base = (f.name || 'Rashirekha').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 60) || 'Rashirekha';
  return `${base}_${f.y}-${pad(f.m)}-${pad(f.d)}.pdf`;
}
function setStatus(msg, kind) { const s = $('status'); s.textContent = msg; s.className = 'status' + (kind ? ' ' + kind : ''); }
let pdfCache = null; // {key, bytes, pages}
const stateKey = () => JSON.stringify(activeTab === 'M' ? ['M', MR && MR.inB, MR && MR.inG, lang] : ['K', R && R.f, lang, style, nodeMode]);
async function getReport() {
  const key = stateKey();
  if (pdfCache && pdfCache.key === key) return pdfCache;
  await fontsReady();
  const canvases = activeTab === 'M' ? drawMatchPage(MR) : [drawPage1(R), drawPage2(R), ...drawReadings(R)], imgs = [];
  canvases.forEach((c, i) => decorate(c, i, canvases.length));
  for (const c of canvases) imgs.push(await canvasJpeg(c));
  const title = activeTab === 'M' ? `Matching ${MR.inB.name || ''} ${MR.inG.name || ''}` : `Janma Patrika ${R.f.name || ''}`;
  pdfCache = { key, canvases, bytes: pdfFromJpegs(imgs, title.trim()) };
  return pdfCache;
}
function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
async function withBusy(btn, fn) {
  if (activeTab === 'M' ? !MR : !R) { setStatus(t(activeTab === 'M' ? 'invalidMatch' : 'invalid'), 'err'); return; }
  btn.disabled = true;
  try { await fn(); } catch (e) { setStatus(t('pdfFail'), 'err'); } finally { btn.disabled = false; }
}
const onPdf = () => withBusy($('btnPdf'), async () => {
  setStatus(t('pdfMaking'));
  const rep = await getReport();
  downloadBlob(new Blob([rep.bytes], { type: 'application/pdf' }), pdfFilename());
  setStatus(t('pdfSaved'), 'ok');
});
const canShareFiles = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] })); } catch (e) { return false; } };
const onShare = () => withBusy($('btnShare'), async () => {
  setStatus(t('pdfMaking'));
  const rep = await getReport(), name = pdfFilename();
  const file = new File([rep.bytes], name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name, text: summaryText() }); setStatus(t('pdfShared'), 'ok'); }
    catch (e) { setStatus(e && e.name === 'AbortError' ? '' : t('pdfFail'), e && e.name === 'AbortError' ? '' : 'err'); }
  } else { downloadBlob(new Blob([rep.bytes], { type: 'application/pdf' }), name); setStatus(t('shareNo'), 'ok'); }
});
const onPrint = () => withBusy($('btnPrint'), async () => {
  setStatus(t('printPrep'));
  const rep = await getReport(), area = $('printArea');
  area.innerHTML = '';
  await Promise.all(rep.canvases.map(c => new Promise(res => { const img = new Image(); img.onload = res; img.onerror = res; img.alt = ''; img.src = c.toDataURL('image/png'); area.appendChild(img); })));
  setStatus('');
  window.print();
});
function summaryText() {
  if (activeTab === 'M' && MR) return [
    `${t('matchTitle')}: ${MR.inB.name || t('boy')} & ${MR.inG.name || t('girl')}`,
    `${num(MR.total)} ${t('outOf')} · ${MR.verdict}`,
    ...MR.rows.map(r => `${r.name}: ${num(r.pts)}/${num(r.max)}`),
    ...MR.notes
  ].join('\n');
  const f = R.f, tz = f.tz;
  return [
    `${t('title')}${f.name ? ' — ' + f.name : ''}`,
    `${fmtDate(R.birthDay)} ${fmtTime(R.birthDay)} · ${placeName(f)}`,
    `${t('lagna')}: ${nm('sign', R.ascS)} ${dms(R.K.asc % 30)}`,
    `${t('rashi')}: ${nm('sign', Math.floor(R.P.Mo.lon / 30))} · ${t('nak')}: ${nm('nak', R.moonNak)} ${t('pada')} ${num(R.moonPada)}`,
    `${t('tithi')}: ${nm('paksha', R.pk)} ${tithiName(R.ps.tithi)} · ${t('vaara')}: ${nm('vaara', R.wd)}`,
    R.curAD ? `${t('running')}: ${plName(R.curMD.lord)} / ${plName(R.curAD.lord)} (${t('to')} ${fmtDate(local(R.curAD.end, tz))})` : ''
  ].filter(Boolean).join('\n');
}
function onCopy() {
  if (activeTab === 'M' ? !MR : !R) { setStatus(t(activeTab === 'M' ? 'invalidMatch' : 'invalid'), 'err'); return; }
  const s = summaryText();
  const fallback = () => {
    let ta = $('copyBox');
    if (!ta) { ta = document.createElement('textarea'); ta.id = 'copyBox'; ta.rows = 6; ta.style.cssText = 'width:100%;font:inherit;padding:.5rem;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink)'; $('actBar').appendChild(ta); }
    ta.value = s; ta.focus(); ta.select(); setStatus(t('copyFail'), 'err');
  };
  try { navigator.clipboard.writeText(s).then(() => setStatus(t('copied'), 'ok'), fallback); } catch (e) { fallback(); }
}

/* ===== LICENCE UI ===== */
let licState = null;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const isoToDate = iso => { const [y, m, d] = iso.split('-').map(Number); return fmtDate({ y, m, d }); };
function renderLicence() {
  const st = licState; if (!st) return;
  const bar = $('licBar'), lock = $('lock');
  $('footVer').textContent = `${t('version')} ${num(APP_CONFIG.version)}`;
  if (st.mode === 'licensed') {
    bar.hidden = true;
    const term = st.info.x ? fill(t('licUntil'), { d: isoToDate(st.info.x) }) : t('licLifetime');
    $('footLic').textContent = `${fill(t('licTo'), { n: st.info.n || '—' })} (${term})`;
  } else {
    $('footLic').textContent = t('trialMode');
    if (st.mode === 'trial') {
      bar.hidden = false;
      bar.classList.toggle('ending', st.trial.left <= 5);
      $('licText').textContent = st.trial.left <= 1 ? t('trialLast') : fill(t('trialLeft'), { n: num(st.trial.left) });
    } else bar.hidden = true;
  }
  const locked = st.mode === 'locked';
  $('appMain').inert = locked; $('appMain').setAttribute('aria-hidden', locked ? 'true' : 'false');
  if (locked) openLock(true); else if (!lock.dataset.user) lock.hidden = true;
  if (!lock.hidden) fillLock(locked);
}
function fillLock(locked) {
  const st = licState;
  $('lockTitle').textContent = locked ? (st.lapsed ? fill(t('licEndedOn'), { d: isoToDate(st.lapsed.x) }) : t('trialOver')) : t('licTitle');
  $('lockMsg').textContent = locked ? t('trialOverMsg') : t('licMsg');
  $('licClose').hidden = locked;
  $('devId').textContent = LIC.deviceId();
  $('licContact').textContent = APP_CONFIG.contact ? `${t('licContactPre')}: ${APP_CONFIG.contact}` : '';
  $('licContact').hidden = !APP_CONFIG.contact;
  $('lockLang').textContent = lang === 'or' ? 'English' : 'ଓଡ଼ିଆ';
  document.querySelectorAll('#lock [data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
}
function openLock(forced) {
  const lock = $('lock');
  if (!forced) lock.dataset.user = '1';
  lock.hidden = false; fillLock(licState && licState.mode === 'locked');
  setTimeout(() => $('licKey').focus(), 50);
}
function closeLock() { const lock = $('lock'); delete lock.dataset.user; lock.hidden = true; $('licStatus').textContent = ''; }
async function onActivate() {
  const s = $('licStatus'), btn = $('licActivate'); btn.disabled = true;
  try {
    const r = await LIC.activate($('licKey').value);
    if (r.ok) {
      s.textContent = t('licOk'); s.className = 'status ok';
      licState = await LIC.status(); renderLicence();
      setTimeout(closeLock, 900);
    } else {
      s.className = 'status err';
      s.textContent = r.reason === 'expired' ? fill(t('licExpired'), { d: isoToDate(r.info.x) }) : r.reason === 'device' ? t('licDeviceBad') : t('licBad');
    }
  } finally { btn.disabled = false; }
}
async function refreshLicence() { try { licState = await LIC.status(); } catch (e) { licState = { mode: 'trial', trial: { left: APP_CONFIG.trialDays } }; } renderLicence(); }

/* ===== WIRING ===== */
let activeTab = 'K';
function render() { renderK(); renderR(); renderM(); renderP(); }
function setStyle(s) { style = s; try { localStorage.setItem('kl-style', s); } catch (e) {} renderK(); }
function setLang(l) { lang = l; try { localStorage.setItem('kl-lang', l); } catch (e) {} applyText(); suggestTz(false); setStatus(''); render(); renderLicence(); }
function setTab(k) {
  activeTab = k; setStatus('');
  ['K', 'R', 'M', 'P'].forEach(id => { $('tab' + id).setAttribute('aria-selected', id === k); $('out' + id).hidden = id !== k; });
  $('birth').hidden = k === 'M' || k === 'R'; $('rform').hidden = k !== 'R'; $('mform').hidden = k !== 'M'; $('pform').hidden = k !== 'P';
  $('actBar').hidden = !(k === 'K' || k === 'M');
  $('tab' + k).scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function init() {
  personFields($('mBoy'), 'b'); personFields($('mGirl'), 'g');
  applyText();
  const setP = (p, nmv, dt, tm, pl) => { $(p + 'Name').value = nmv; $(p + 'Date').value = dt; $(p + 'Time').value = tm; $(p + 'Place').value = String(pl); $(p + 'Tz').value = '5.5'; };
  setP('b', lang === 'or' ? 'ବର (ଉଦାହରଣ)' : 'Groom (example)', '1988-03-12', '08:15:00', 1);
  setP('g', lang === 'or' ? 'କନ୍ୟା (ଉଦାହରଣ)' : 'Bride (example)', '1991-11-05', '14:40:00', 2);
  $('fName').value = lang === 'or' ? 'ଉଦାହରଣ' : 'Example';
  $('fDate').value = '1990-08-15'; $('fTime').value = '10:30:00';
  $('fPlace').value = '0'; $('fLat').value = PLACES[0][3]; $('fLon').value = PLACES[0][4]; $('fTz').value = '5.5';
  const now = new Date(Date.now() + 5.5 * 3600000);
  $('pDate').value = $('rDate').value = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}`;
  $('rDate').addEventListener('change', renderR);
  $('rform').addEventListener('submit', e => e.preventDefault());
  $('mform').addEventListener('submit', e => { e.preventDefault(); setStatus(''); renderM(); });
  $('mform').addEventListener('input', () => { $('mEx').hidden = true; });
  $('mform').addEventListener('change', () => { setStatus(''); renderM(); });
  $('fPlace').addEventListener('change', e => {
    const v = e.target.value; if (v === 'custom') { $('fLat').focus(); return; }
    $('fLat').value = PLACES[+v][3]; $('fLon').value = PLACES[+v][4]; renderP(); renderR();
  });
  ['fLat', 'fLon'].forEach(id => $(id).addEventListener('input', () => { $('fPlace').value = 'custom'; }));
  $('fDate').addEventListener('change', () => suggestTz(true));
  $('fNode').addEventListener('change', e => { nodeMode = e.target.value; try { localStorage.setItem('kl-node', nodeMode); } catch (er) {} renderK(); });
  $('birth').addEventListener('input', () => { if (!edited) { edited = true; $('exNote').hidden = true; } });
  $('birth').addEventListener('submit', e => { e.preventDefault(); setStatus(''); renderK(); renderR(); renderP(); });
  $('fTz').addEventListener('change', () => { renderP(); renderR(); });
  $('pDate').addEventListener('change', renderP);
  $('pform').addEventListener('submit', e => e.preventDefault());
  $('lnEn').onclick = () => setLang('en'); $('lnOr').onclick = () => setLang('or');
  ['K', 'R', 'M', 'P'].forEach(id => { $('tab' + id).onclick = () => setTab(id); });
  $('btnPdf').addEventListener('click', onPdf);
  $('btnShare').addEventListener('click', onShare);
  $('btnShare').hidden = !canShareFiles();
  $('btnPrint').addEventListener('click', onPrint);
  $('btnCopy').addEventListener('click', onCopy);
  $('licOpen').addEventListener('click', () => openLock(false));
  $('licManage').addEventListener('click', () => openLock(false));
  $('licClose').addEventListener('click', closeLock);
  $('licActivate').addEventListener('click', onActivate);
  $('lockLang').addEventListener('click', () => setLang(lang === 'or' ? 'en' : 'or'));
  $('devCopy').addEventListener('click', () => { try { navigator.clipboard.writeText(LIC.deviceId()).catch(() => {}); } catch (e) {} });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('lock').hidden && licState && licState.mode !== 'locked') closeLock(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshLicence(); });
  render();
  refreshLicence();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();
