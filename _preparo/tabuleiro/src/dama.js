// regras da dama brasileira: captura obrigatória pela maioria, pedra captura para trás, dama voa
const DIR4 = [[-1, -1], [-1, 1], [1, -1], [1, 1]], dentro = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const inicioDama = () => Array.from({ length: 64 }, (_, i) => { const r = i >> 3, c = i & 7; return (r + c) % 2 ? (r < 3 ? -1 : r > 4 ? 1 : 0) : 0; });
function lances(b, s) {
  const caps = [], sim = [];
  for (let i = 0; i < 64; i++) { const p = b[i]; if (p * s <= 0) continue; const rei = Math.abs(p) === 2, r0 = i >> 3, c0 = i & 7; b[i] = 0;
    const rec = (r, c, tom, cam) => { let foi = false; for (const [dr, dc] of DIR4) { let a = r + dr, d = c + dc; if (rei) while (dentro(a, d) && !b[a * 8 + d]) { a += dr; d += dc; } if (!dentro(a, d)) continue; const k = a * 8 + d; if (b[k] * s >= 0 || tom.includes(k)) continue; let x = a + dr, y = d + dc; while (dentro(x, y) && !b[x * 8 + y]) { foi = true; rec(x, y, [...tom, k], [...cam, x * 8 + y]); if (!rei) break; x += dr; y += dc; } } if (!foi && tom.length) caps.push({ de: i, para: r * 8 + c, tom, cam }); };
    rec(r0, c0, [], []); b[i] = p;
    for (const [dr, dc] of DIR4) { if (!rei && dr !== -s) continue; let a = r0 + dr, d = c0 + dc; while (dentro(a, d) && !b[a * 8 + d]) { sim.push({ de: i, para: a * 8 + d, tom: [], cam: [a * 8 + d] }); if (!rei) break; a += dr; d += dc; } } }
  if (!caps.length) return sim; const m = Math.max(...caps.map((x) => x.tom.length)), v = new Set(); return caps.filter((x) => { if (x.tom.length < m) return false; const h = x.de + '-' + x.para + '-' + [...x.tom].sort().join(); if (v.has(h)) return false; v.add(h); return true; });
}
const joga = (b, l) => { const n = b.slice(), s = Math.sign(n[l.de]); n[l.para] = n[l.de]; if (l.para !== l.de) n[l.de] = 0; l.tom.forEach((k) => { n[k] = 0; }); if (l.para >> 3 === (s > 0 ? 0 : 7)) n[l.para] = 2 * s; return n; };
const valor = (b) => { let v = 0; for (let i = 0; i < 64; i++) { const p = b[i]; if (p === 1) v += 100 + (7 - (i >> 3)) * 3; else if (p === -1) v -= 100 + (i >> 3) * 3; else if (p) v += p * 165; } return v; };
function pensa(b, s, n, a = -1e9, z = 1e9) { const l = lances(b, s); if (!l.length) return -1e6 - n; if (n <= 0 && !l[0].tom.length) return valor(b) * s; for (const x of l) { const v = -pensa(joga(b, x), -s, n - 1, -z, -a); if (v > a) a = v; if (a >= z) break; } return a; }
const melhor = (b, s, n) => { let m = -1e9, r = []; for (const x of lances(b, s)) { const v = -pensa(joga(b, x), -s, n - 1); if (v > m + 4) { m = v; r = [x]; } else if (v >= m - 4) r.push(x); } return r[Math.floor(Math.random() * r.length)]; };
