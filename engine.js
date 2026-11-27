/* Rashirekha - astronomy engine (Meeus Sun & Moon, orbital elements for planets, Lahiri ayanamsa) */
const ENG = (() => {
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const norm = x => ((x % 360) + 360) % 360;
  const sin = x => Math.sin(x * D2R), cos = x => Math.cos(x * D2R), tan = x => Math.tan(x * D2R);
  const atan2 = (y, x) => Math.atan2(y, x) * R2D;

  function jd(y, m, d, h) {
    if (m <= 2) { y -= 1; m += 12; }
    let B = 0;
    if (y > 1582 || (y === 1582 && (m > 10 || (m === 10 && d >= 15)))) { const A = Math.floor(y / 100); B = 2 - A + Math.floor(A / 4); }
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + h / 24 + B - 1524.5;
  }
  function cal(j) {
    j += 0.5; const Z = Math.floor(j), F = j - Z;
    let A = Z;
    if (Z >= 2299161) { const al = Math.floor((Z - 1867216.25) / 36524.25); A = Z + 1 + al - Math.floor(al / 4); }
    const B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E) + F;
    const m = E < 14 ? E - 1 : E - 13, y = m > 2 ? C - 4716 : C - 4715;
    const d = Math.floor(day);
    return { y, m, d, h: (day - d) * 24 };
  }
  // Delta T in seconds (Espenak & Meeus polynomials)
  function deltaT(yr) {
    let t;
    if (yr >= 2005 && yr < 2050) { t = yr - 2000; return 62.92 + 0.32217 * t + 0.005589 * t * t; }
    if (yr >= 1986 && yr < 2005) { t = yr - 2000; return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
    if (yr >= 1961 && yr < 1986) { t = yr - 1975; return 45.45 + 1.067 * t - t * t / 260 - t ** 3 / 718; }
    if (yr >= 1941 && yr < 1961) { t = yr - 1950; return 29.07 + 0.407 * t - t * t / 233 + t ** 3 / 2547; }
    if (yr >= 1920 && yr < 1941) { t = yr - 1920; return 21.20 + 0.84493 * t - 0.0761 * t * t + 0.0020936 * t ** 3; }
    if (yr >= 1900 && yr < 1920) { t = yr - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
    if (yr >= 1860 && yr < 1900) { t = yr - 1860; return 7.62 + 0.5737 * t - 0.251754 * t * t + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174; }
    if (yr >= 1800 && yr < 1860) { t = yr - 1800; return 13.72 - 0.332447 * t + 0.0068612 * t * t + 0.0041116 * t ** 3 - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7; }
    const u = (yr - 1820) / 100; let v = -20 + 32 * u * u;
    if (yr >= 2050 && yr < 2150) v -= 0.5628 * (2150 - yr);
    return v;
  }
  const tt = jdUT => { const c = cal(jdUT); return jdUT + deltaT(c.y + (c.m - 0.5) / 12) / 86400; };
  const cent = j => (j - 2451545) / 36525;

  // Lahiri (Chitrapaksha) ayanamsa, mean equinox of date
  function ayanamsa(jde) {
    const p = t => 5029.0966 * t + 1.11113 * t * t;
    return 23.245524743 + (p(cent(jde)) - p(cent(2435553.5))) / 3600;
  }

  // Sun (Meeus ch. 25), mean equinox of date
  function sun(jde) {
    const T = cent(jde);
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
    const tl = L0 + C, nu = M + C;
    return { geo: norm(tl), app: norm(tl - 0.00569), R: 1.000001018 * (1 - e * e) / (1 + e * cos(nu)) };
  }

  // Moon (Meeus ch. 47, full longitude table)
  const ML = [
    [0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],
    [2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],
    [0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],
    [4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],
    [2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],
    [1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],
    [2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],
    [0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],
    [4,-1,0,0,520],[1,0,-2,0,-487],[2,1,0,-2,-399],[0,0,2,-2,-381],[1,1,1,0,351],[3,0,-2,0,-340],
    [4,0,-3,0,330],[2,-1,2,0,327],[0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]
  ];
  function moonArgs(jde) {
    const T = cent(jde);
    return {
      T,
      Lp: 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T ** 3 / 538841,
      D: 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T ** 3 / 545868,
      M: 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T,
      Mp: 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T ** 3 / 69699,
      F: 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T,
      E: 1 - 0.002516 * T - 0.0000074 * T * T
    };
  }
  function moon(jde) {
    const { T, Lp, D, M, Mp, F, E } = moonArgs(jde);
    const A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.290 * T;
    let s = 0;
    for (const [d, m, mp, f, c] of ML) {
      let k = c; const am = Math.abs(m);
      if (am === 1) k *= E; else if (am === 2) k *= E * E;
      s += k * sin(d * D + m * M + mp * Mp + f * F);
    }
    s += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
    return norm(Lp + s / 1e6);
  }
  const meanNode = jde => { const T = cent(jde); return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T ** 3 / 467441); };
  // True node: mean node plus the main periodic terms (Meeus ch. 47)
  function trueNode(jde) {
    const { D, M, Mp, F } = moonArgs(jde);
    return norm(meanNode(jde) - 1.4979 * sin(2 * (D - F)) - 0.1500 * sin(M) - 0.1226 * sin(2 * D) + 0.1176 * sin(2 * F) - 0.0801 * sin(2 * (Mp - F)));
  }

  // Planets: orbital elements of date with Jupiter/Saturn mutual perturbations
  const PL = {
    Me: [48.3313, 3.24587e-5, 7.0047, 5.00e-8, 29.1241, 1.01444e-5, 0.387098, 0.205635, 5.59e-10, 168.6562, 4.0923344368],
    Ve: [76.6799, 2.46590e-5, 3.3946, 2.75e-8, 54.8910, 1.38374e-5, 0.723330, 0.006773, -1.302e-9, 48.0052, 1.6021302244],
    Ma: [49.5574, 2.11081e-5, 1.8497, -1.78e-8, 286.5016, 2.92961e-5, 1.523688, 0.093405, 2.516e-9, 18.6021, 0.5240207766],
    Ju: [100.4542, 2.76854e-5, 1.3030, -1.557e-7, 273.8777, 1.64505e-5, 5.20256, 0.048498, 4.469e-9, 19.8950, 0.0830853001],
    Sa: [113.6634, 2.38980e-5, 2.4886, -1.081e-7, 339.3939, 2.97661e-5, 9.55475, 0.055546, -9.499e-9, 316.9670, 0.0334442282]
  };
  function helio(k, d) {
    const p = PL[k];
    const N = p[0] + p[1] * d, i = p[2] + p[3] * d, w = p[4] + p[5] * d, a = p[6], e = p[7] + p[8] * d, M = norm(p[9] + p[10] * d);
    let Ea = M + R2D * e * sin(M) * (1 + e * cos(M));
    for (let n = 0; n < 12; n++) Ea -= (Ea - R2D * e * sin(Ea) - M) / (1 - e * cos(Ea));
    const xv = a * (cos(Ea) - e), yv = a * Math.sqrt(1 - e * e) * sin(Ea);
    const v = atan2(yv, xv), r = Math.hypot(xv, yv), u = v + w;
    const xh = r * (cos(N) * cos(u) - sin(N) * sin(u) * cos(i));
    const yh = r * (sin(N) * cos(u) + cos(N) * sin(u) * cos(i));
    const zh = r * sin(u) * sin(i);
    let lon = atan2(yh, xh), lat = atan2(zh, Math.hypot(xh, yh));
    if (k === 'Ju' || k === 'Sa') {
      const Mj = 19.8950 + 0.0830853001 * d, Ms = 316.9670 + 0.0334442282 * d;
      if (k === 'Ju') lon += -0.332 * sin(2 * Mj - 5 * Ms - 67.6) - 0.056 * sin(2 * Mj - 2 * Ms + 21) + 0.042 * sin(3 * Mj - 5 * Ms + 21)
        - 0.036 * sin(Mj - 2 * Ms) + 0.022 * cos(Mj - Ms) + 0.023 * sin(2 * Mj - 3 * Ms + 52) - 0.016 * sin(Mj - 5 * Ms - 69);
      else {
        lon += 0.812 * sin(2 * Mj - 5 * Ms - 67.6) - 0.229 * cos(2 * Mj - 4 * Ms - 2) + 0.119 * sin(Mj - 2 * Ms - 3)
          + 0.046 * sin(2 * Mj - 6 * Ms - 69) + 0.014 * sin(Mj - 3 * Ms + 32);
        lat += -0.020 * cos(2 * Mj - 4 * Ms - 2) + 0.018 * sin(2 * Mj - 6 * Ms - 49);
      }
    }
    return { lon, lat, r };
  }
  function geoOf(h, s) {
    const x = h.r * cos(h.lat) * cos(h.lon) + s.R * cos(s.geo);
    const y = h.r * cos(h.lat) * sin(h.lon) + s.R * sin(s.geo);
    const z = h.r * sin(h.lat);
    return { lon: norm(atan2(y, x)), dist: Math.hypot(x, y, z) };
  }
  function planet(k, jde) {
    const s = sun(jde), d = jde - 2451543.5;
    let g = geoOf(helio(k, d), s);
    g = geoOf(helio(k, d - 0.0057755183 * g.dist), s); // light time
    return norm(g.lon - 0.00569); // annual aberration, approx.
  }
  function tropical(k, jde, trueN) {
    if (k === 'Su') return sun(jde).app;
    if (k === 'Mo') return moon(jde);
    if (k === 'Ra') return trueN ? trueNode(jde) : meanNode(jde);
    if (k === 'Ke') return norm((trueN ? trueNode(jde) : meanNode(jde)) + 180);
    return planet(k, jde);
  }
  const obliq = jde => { const T = cent(jde); return 23.4392911 - 0.0130042 * T - 1.64e-7 * T * T; };
  const gmst = jdUT => { const T = cent(jdUT); return norm(280.46061837 + 360.98564736629 * (jdUT - 2451545) + 0.000387933 * T * T - T ** 3 / 38710000); };
  function ascendant(jdUT, lat, lon) {
    const ramc = norm(gmst(jdUT) + lon), eps = obliq(tt(jdUT));
    return norm(atan2(cos(ramc), -(sin(ramc) * cos(eps) + tan(lat) * sin(eps))));
  }
  const ascSid = (jdUT, lat, lon) => norm(ascendant(jdUT, lat, lon) - ayanamsa(tt(jdUT)));
  // Birth-time window (JD UT) during which the lagna stays in the same sign
  function lagnaSpan(jdUT, lat, lon) {
    const sg = j => Math.floor(ascSid(j, lat, lon) / 30), s0 = sg(jdUT), step = 2 / 1440;
    const edge = dir => {
      let a = jdUT, b = jdUT;
      for (let n = 0; n < 240; n++) { b = a + dir * step; if (sg(b) !== s0) break; a = b; }
      for (let n = 0; n < 20; n++) { const m = (a + b) / 2; if (sg(m) === s0) a = m; else b = m; }
      return a;
    };
    return [edge(-1), edge(1)];
  }
  function sunAlt(jdUT, lat, lon) {
    const jde = tt(jdUT), L = sun(jde).app, eps = obliq(jde);
    const ra = atan2(cos(eps) * sin(L), cos(L)), dec = Math.asin(sin(eps) * sin(L)) * R2D;
    const H = gmst(jdUT) + lon - ra;
    return Math.asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(H)) * R2D;
  }
  // Rise/set of the Sun's upper limb with standard refraction (-0.833 deg)
  function sunRiseSet(y, m, d, tz, lat, lon) {
    const j0 = jd(y, m, d, 0) - tz / 24, f = j => sunAlt(j, lat, lon) + 0.833;
    const out = { rise: null, set: null }, step = 1 / 48;
    let a = j0, fa = f(a);
    for (let b = j0 + step; b <= j0 + 1 + 1e-9; b += step) {
      const fb = f(b);
      if ((fa < 0) !== (fb < 0)) {
        let lo = a, hi = b, flo = fa;
        for (let n = 0; n < 30; n++) { const mid = (lo + hi) / 2, fm = f(mid); if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid; }
        if (fa < 0 && !out.rise) out.rise = (lo + hi) / 2; else if (fa >= 0 && !out.set) out.set = (lo + hi) / 2;
      }
      a = b; fa = fb;
    }
    return out;
  }

  const KEYS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const NAK = 40 / 3;
  function kundli(jdUT, lat, lon, trueN) {
    const jde = tt(jdUT), ay = ayanamsa(jde), sid = x => norm(x - ay);
    const planets = KEYS.map(k => {
      const l = tropical(k, jde, trueN);
      let sp = tropical(k, jde + 0.25, trueN) - tropical(k, jde - 0.25, trueN);
      if (sp > 180) sp -= 360; if (sp < -180) sp += 360;
      return { k, lon: sid(l), speed: sp * 2, retro: sp < 0 };
    });
    return { jdUT, ay, asc: sid(ascendant(jdUT, lat, lon)), planets };
  }
  function pState(jdUT) {
    const jde = tt(jdUT), ay = ayanamsa(jde);
    const s = sun(jde).app, m = moon(jde), diff = norm(m - s);
    const ms = norm(m - ay), ss = norm(s - ay);
    return { tithi: Math.floor(diff / 12), karana: Math.floor(diff / 6), nak: Math.floor(ms / NAK), pada: Math.floor((ms % NAK) / (NAK / 4)),
      yoga: Math.floor(norm(ms + ss) / NAK), sunSign: Math.floor(ss / 30), moonSign: Math.floor(ms / 30) };
  }
  // Time (JD UT) when pState(jd)[key] next changes
  function endOf(jdUT, key) {
    const v0 = pState(jdUT)[key]; let a = jdUT, b = jdUT;
    for (let n = 0; n < 80; n++) { b = a + 1 / 24; if (pState(b)[key] !== v0) break; a = b; }
    for (let n = 0; n < 22; n++) { const mid = (a + b) / 2; if (pState(mid)[key] === v0) a = mid; else b = mid; }
    return b;
  }
  const DL = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'], DY = [7, 20, 6, 10, 7, 18, 16, 19, 17], YEAR = 365.25;
  function dasha(moonSid, jdBirth) {
    const n = Math.floor(moonSid / NAK), frac = (moonSid % NAK) / NAK, i0 = n % 9;
    let start = jdBirth - frac * DY[i0] * YEAR;
    const list = [];
    for (let c = 0; c < 10; c++) {
      const i = (i0 + c) % 9, len = DY[i] * YEAR, sub = [];
      let ss = start;
      for (let j = 0; j < 9; j++) { const q = (i + j) % 9, l2 = len * DY[q] / 120; sub.push({ lord: DL[q], start: ss, end: ss + l2 }); ss += l2; }
      list.push({ lord: DL[i], start, end: start + len, sub });
      start += len;
    }
    return { list, balanceDays: (1 - frac) * DY[i0] * YEAR, nakLord: DL[i0] };
  }
  return { jd, cal, tt, deltaT, ayanamsa, sun, moon, meanNode, trueNode, planet, tropical, ascendant, ascSid, lagnaSpan, sunRiseSet, kundli, pState, endOf, dasha, KEYS, NAK, norm };
})();
