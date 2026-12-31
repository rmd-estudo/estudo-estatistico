/* RMD Bingo em 3D — só no aparelho que sorteia: a baleia de Jonas (infantil) e o salão dos vitrais (adulto). 31/12/2026.
   Se o aparelho não tiver 3D ou ficar lento, o bingo volta sozinho para o desenho de antes. */
//CABECA
//MUNDO
// ------------------------------------------------------------------ bingo
const raiz = document.documentElement, FP = 40, TG = Math.tan(FP * PI / 360), RG = 1.5, YG = 3.65, RB = .17, N75 = 75;
cam.fov = FP; const amort = (a, b, v, dt) => mix(a, b, 1 - Math.exp(-v * dt));
let modoB = '', temaB = '', viva = true, mundoOk = false;
const inf = () => modoB === 'infantil', CORES = { infantil: ['#E5352B', '#1C6FE0', '#0B8A4B', '#8A35D0', '#D96300'], adulto: ['#9C2F2B', '#1E5A8A', '#2E7148', '#6A3F82', '#A85E17'] };
const col = (n) => Math.floor((n - 1) / 15), LET = 'BINGO', fonte = () => inf() ? 'Chango' : 'Limelight';
// reflexo do ouro e das bolas
const pm = new THREE.PMREMGenerator(R); const envs = {};
function reflexo() { return envs[modoB] ||= (() => { const s = new THREE.Scene(), b = (c, f, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f) })); m.position.set(x, y, z); s.add(m); }; s.background = new THREE.Color(inf() ? '#8fd0f2' : '#4a3a24'); b(inf() ? '#2c86c0' : '#1c1710', 1, 0, -8, 0, 40, 1, 40); b('#fff4d8', 6, 0, 9, 3, 7, 1, 5); b('#ffffff', 3.5, -9, 4, 5, 1, 6, 4); b('#ffd9a0', 3, 9, 3, 2, 1, 7, 3); return pm.fromScene(s, .03).texture; })(); }
const ouroMat = new THREE.MeshStandardMaterial({ color: '#f0b53c', metalness: .95, roughness: .24 });
const bolaMat = new THREE.MeshStandardMaterial({ roughness: .28, envMapIntensity: .55 }), grandeMat = new THREE.MeshStandardMaterial({ roughness: .2, envMapIntensity: .4 });
// o número desenhado na bola, dos dois lados
function rosto(x, n, X, Y, w, h) { const c = CORES[modoB][col(n)], k = inf(), g = x.createLinearGradient(0, Y, 0, Y + h); if (k) { x.fillStyle = c; } else { g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#eadcb9'); x.fillStyle = g; } x.fillRect(X, Y, w, h); if (!k) { x.fillStyle = c; x.fillRect(X, Y + h * .06, w, h * .06); x.fillRect(X, Y + h * .88, w, h * .06); }
  for (const u of [.25, .75]) { const cx = X + w * u, cy = Y + h / 2, r = h * (k ? .3 : .285); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = k ? '#ffffff' : '#fffaf0'; x.fill(); if (!k) { x.lineWidth = h * .028; x.strokeStyle = c; x.stroke(); x.beginPath(); x.arc(cx, cy, r * .86, 0, 7); x.lineWidth = h * .008; x.strokeStyle = '#c99a4a'; x.stroke(); } x.textAlign = 'center'; x.fillStyle = c; x.font = `700 ${h * .15}px ${k ? 'Chango' : '"Josefin Sans"'}`; x.textBaseline = 'middle'; x.fillText(LET[col(n)], cx, cy - r * .56); x.fillStyle = k ? '#1b1b3a' : '#14302e'; x.font = `400 ${h * (k ? .27 : .34)}px ${fonte()}`; x.fillText(n, cx, cy + r * .24); } }
const tela2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, x: c.getContext('2d'), t }; };
const atlas = tela2(2048, 1280), gr = tela2(1024, 512); bolaMat.map = atlas.t; grandeMat.map = gr.t;
bolaMat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float num;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vec2((mod(num,8.)+vMapUv.x)/8.,1.-(floor(num/8.)+1.-vMapUv.y)/10.);'); };
const gb = new THREE.SphereGeometry(RB, 18, 12), bolas = new THREE.InstancedMesh(gb, bolaMat, N75); gb.setAttribute('num', new THREE.InstancedBufferAttribute(new Float32Array(N75).map((_, i) => i), 1)); bolas.castShadow = true; bolas.frustumCulled = false; cena.add(bolas);
const B = Array.from({ length: N75 }, (_, i) => { const a = acaso(i) * 6.28, r = Math.sqrt(acaso(i + 200)) * .9; return { n: i + 1, on: true, p: V(Math.cos(a) * r, -.9 + acaso(i + 90) * 1.5, Math.sin(a) * r), v: V(), q: new THREE.Quaternion() }; });
const grande = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), grandeMat); grande.visible = false; cena.add(grande);
let numG = 0; function pinta(n) { if (numG !== n) { numG = n; rosto(gr.x, n, 0, 0, 1024, 512); gr.t.needsUpdate = true; } }
const vidroG = new THREE.Mesh(new THREE.SphereGeometry(RG + .1, 40, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color('#ffffff') } }, vertexShader: 'varying vec3 n,v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform vec3 c; varying vec3 n,v; void main(){ float k=1.-abs(dot(normalize(n),normalize(v))); float b=smoothstep(.965,.99,dot(normalize(n),normalize(vec3(-.45,.62,.64)))); gl_FragColor=vec4(c,.07+.75*pow(k,2.6)+b*.8); }' })); vidroG.position.y = YG; vidroG.renderOrder = 5; cena.add(vidroG);

// ---------------- as bolas pulam de verdade dentro do globo
let forca = 0, giroG = 0, velG = .25, dorme = 0; const d3 = V(), eixo = V(), q4 = new THREE.Quaternion(), M4 = new THREE.Matrix4(), UM = V(1, 1, 1), NADA = V(.0001, .0001, .0001);
function fisica(dt, t) {
  const L = B.filter((b) => b.on), h = Math.min(dt, .034) / 2, lim2 = RG - RB, dd = RB * 2.02; const mexe = forca > .02 || dorme > 0; dorme -= dt; if (forca > .02) dorme = 2.2;
  if (mexe) for (let s = 0; s < 2; s++) {
    for (const b of L) { b.v.y -= 9 * h; if (forca > .02) { if (inf()) { const r = Math.hypot(b.p.x, b.p.z); if (r < .75) b.v.y += 46 * forca * (1 - r / 1.1) * h; b.v.x += (Math.sin(t * 5 + b.n) * 9 - b.p.z * 5) * forca * h; b.v.z += (Math.cos(t * 4.3 + b.n * 2) * 9 + b.p.x * 5) * forca * h; } else if (b.p.length() > lim2 * .72) { b.v.y += b.p.z * 24 * forca * h; b.v.z -= b.p.y * 24 * forca * h; b.v.x += Math.sin(t * 6 + b.n) * 5 * forca * h; } } b.v.multiplyScalar(1 - .5 * h); b.p.addScaledVector(b.v, h); }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; d3.subVectors(b.p, a.p); const m = d3.lengthSq(); if (m > dd * dd || m < 1e-6) continue; const l = Math.sqrt(m); d3.multiplyScalar(1 / l); const e = (dd - l) / 2; a.p.addScaledVector(d3, -e); b.p.addScaledVector(d3, e); const w = b.v.dot(d3) - a.v.dot(d3); if (w < 0) { a.v.addScaledVector(d3, w * .82); b.v.addScaledVector(d3, -w * .82); } }
    for (const b of L) { const l = b.p.length(); if (l > lim2) { d3.copy(b.p).multiplyScalar(1 / l); b.p.copy(d3).multiplyScalar(lim2); const w = b.v.dot(d3); if (w > 0) b.v.addScaledVector(d3, -w * 1.55); } }
  }
  for (const b of B) { if (!b.on) { M4.compose(b.p, b.q, NADA); bolas.setMatrixAt(b.n - 1, M4); continue; } if (mexe) { const s = b.v.length(); if (s > .05) { eixo.set(b.v.z, .2 * b.v.x, -b.v.x).normalize(); q4.setFromAxisAngle(eixo, Math.min(.5, s * dt * 2.4)); b.q.premultiply(q4); } } d3.copy(b.p); d3.y += YG + salto.y; M4.compose(d3, b.q, UM); bolas.setMatrixAt(b.n - 1, M4); }
  bolas.instanceMatrix.needsUpdate = true;
}
const salto = V();

// ---------------- infantil: a baleia de Jonas
let W = {};
const ouroDe = (f, pai) => { const g = new THREE.Group(); f(g); const o = new THREE.Mesh(junta(g), ouroMat); o.castShadow = true; o.receiveShadow = true; pai.add(o); return o; };
function mar() {
  const esc = temaB === 'escuro', cla = temaB === 'claro'; ceu = esc ? 'noite' : 'dia';
  ambiente({ alto: cla ? '#8fd6ff' : '#1f9df0', baixo: cla ? '#effaff' : '#c4efff', nevoa: '#c4efff', perto: 34, longe: 120, f: 2.3, h: 1.55, chao: '#7cc8ff', pos: [-7, 16, 11] });
  agua(cla ? '#7fe6ea' : '#35cfe6', cla ? '#4bbfe8' : '#1583d6', '#ffffff');
  for (const [x, y, z, e] of [[-16, 11, -34, 1.7], [15, 13, -38, 2], [2, 16, -46, 1.6], [-30, 9, -44, 2.2], [30, 8, -40, 1.8]]) { const n = nuvem(x, y, z, e, esc ? '#8ea3dc' : '#ffffff'); (W.nuvens ||= []).push(n); }
  // arco-íris com as cinco cores do BINGO
  CORES.infantil.concat('#ffc91f').forEach((c, k) => { const o = new THREE.Mesh(new THREE.TorusGeometry(17 - k * .75, .4, 8, 60, PI), new THREE.MeshBasicMaterial({ color: tn(c), transparent: true, opacity: esc ? .35 : .62, fog: false })); o.position.set(1, -2, -30); palco.add(o); });
  // ilha da igrejinha e ilha das palmeiras
  const ilha = grupo(-9.5, 0, -11); const areia = malha(bola(3.4, 24, 14), tn('#ffe0a0'), 0, -.6, 0, ilha); areia.scale.y = .34; const mt = malha(bola(2.5, 24, 14), tn('#59c767'), -.2, -.2, -.4, ilha); mt.scale.y = .42; casinha(ilha, 0, .72, -.3, 1.5, 1.35, '#ffffff', .35);
  const tr = grupo(.02, .72, -.3, ilha); tr.rotation.y = .35; malha(cone(1.25, .9, 4), tn('#e5352b'), 0, 1.95, 0, tr).rotation.y = PI / 4; malha(caixa(.55, 1.9, .55, .04), tn('#ffffff'), 0, 1.4, .8, tr); malha(cone(.5, .7, 4), tn('#e5352b'), 0, 2.65, .8, tr).rotation.y = PI / 4; malha(caixa(.09, .6, .09, .02), '#ffc91f', 0, 3.2, .8, tr); malha(caixa(.34, .09, .09, .02), '#ffc91f', 0, 3.28, .8, tr); arvore(-1.7, .4, .5, 1.1, ilha, tn('#3da84d')); arvore(1.6, .4, -.6, 1.3, ilha, tn('#3da84d')); congela(ilha);
  const il2 = grupo(11, 0, -13); const a2 = malha(bola(3, 24, 14), tn('#ffe0a0'), 0, -.55, 0, il2); a2.scale.y = .34; congela(il2); const p1 = palmeira(10.4, .3, -13, 1.5), p2 = palmeira(12, .3, -13.4, 1.15); W.palm = [p1, p2];
  // a baleia
  const g = W.bal = grupo(0, 0, 0), c = tn('#2f86ea'), cl = tn('#f2fbff'); W.corpo = grupo(0, 0, 0, g); g.rotation.y = -.3; const fixo = grupo(0, 0, 0, W.corpo);
  let m = malha(bola(1, 40, 28), c, 0, .62, 0, fixo); m.scale.set(2.5, 1.72, 2.9); m = malha(bola(1, 40, 28), cl, 0, .18, .3, fixo); m.scale.set(2.36, 1.42, 2.72);
  for (let k = 0; k < 5; k++) { const l = malha(caps(.035, .5), tn('#b9dcf5'), (k - 2) * .42, -.02 - Math.abs(k - 2) * .02, 2.94 - Math.abs(k - 2) * .1, fixo); l.rotation.x = -.35; }
  for (const l of [-1, 1]) { m = malha(bola(.36, 16, 12), tn('#ff9fc0'), l * 1.62, .72, 2.02, fixo); m.scale.set(1, .62, .4); m.rotation.y = l * .6; malha(bola(.13, 10, 8), tn('#5aa5f5'), l * .95, 2.05, 1.2, fixo).scale.y = .4; }
  congela(fixo);
  W.olhos = [-1, 1].map((l) => { const o = grupo(l * .98, 1.28, 2.22, W.corpo); o.rotation.y = l * .28; const b = malha(bola(.46, 22, 16), '#ffffff', 0, 0, 0, o); b.scale.z = .72; const p = grupo(0, 0, .2, o); malha(bola(.25, 18, 12), '#13204a', 0, 0, .06, p); malha(bola(.085, 10, 8), brilho('#ffffff', 1), .09, .11, .27, p); o.userData.pup = p; return o; });
  W.boca = malha(bola(1, 24, 16), '#7a1f3a', 0, .6, 2.78, W.corpo); W.boca.castShadow = false; W.lingua = malha(bola(1, 18, 12), '#ff7f9c', 0, .42, 2.98, W.corpo); W.lingua.castShadow = false; W.riso = malha(new THREE.TorusGeometry(.72, .07, 8, 28, PI * .8), '#13315f', 0, 1.12, 2.93, W.corpo); W.riso.rotation.z = -PI * .9; W.riso.castShadow = false;
  W.nad = [-1, 1].map((l) => { const n = grupo(l * 2.3, .5, .5, W.corpo), a = malha(bola(1, 18, 12), c, l * .75, -.1, 0, n); a.scale.set(1, .16, .55); return n; });
  W.cauda = grupo(0, .9, -2.6, W.corpo); m = malha(cil(.28, .85, 2, 14), c, 0, .55, -.5, W.cauda); m.rotation.x = -.75; for (const l of [-1, 1]) { const f = malha(bola(1, 18, 12), c, l * .85, 1.55, -1.15, W.cauda); f.scale.set(1.05, .18, .55); f.rotation.z = l * .35; f.rotation.y = l * .3; }
  // a coroa que segura o globo e a boquinha de cima
  W.ouros = ouroDe((q) => { malha(cil(1.02, 1.28, .34, 32), '#fff', 0, 2.34, 0, q); const t = malha(new THREE.TorusGeometry(1.02, .1, 10, 40), '#fff', 0, 2.52, 0, q); t.rotation.x = PI / 2; malha(cil(.34, .26, .5, 20), '#fff', 0, YG + RG + .26, 0, q); const u = malha(new THREE.TorusGeometry(.35, .07, 10, 28), '#fff', 0, YG + RG + .5, 0, q); u.rotation.x = PI / 2; }, W.corpo); W.corpo.rotation.y = 0;
  W.jatoM = new THREE.MeshBasicMaterial({ color: '#dff7ff', transparent: true, opacity: .5, depthWrite: false }); W.jato = malha(cil(.3, .2, 1, 14), W.jatoM, 0, 2.4, 0, W.corpo); W.jato.castShadow = W.jato.receiveShadow = false; W.jato.visible = false; W.jatoH = 0;
  // Jonas no barquinho
  const j = W.jonas = grupo(-4.7, 0, 1.6); j.rotation.y = .3; const bc = grupo(0, 0, 0, j); m = malha(new THREE.SphereGeometry(1, 28, 12, 0, 6.2832, PI / 2, PI / 2), '#b06a35', 0, .55, 0, bc); m.scale.set(1.5, .85, .85); m = malha(new THREE.TorusGeometry(1, .07, 8, 36), '#e5352b', 0, .55, 0, bc); m.rotation.x = PI / 2; m.scale.set(1.5, .85, 1.2); m = malha(cil(1, 1, .04, 28), '#7a4522', 0, .42, 0, bc); m.scale.set(1.42, 1, .78); malha(cil(.06, .07, 3.3, 8), '#7a4522', -.75, 1.9, 0, bc); malha(caixa(1.3, 1.25, .07, .02), '#fff3dc', -.75, 2.75, .06, bc); malha(caixa(1.32, .2, .09, .02), '#e5352b', -.75, 2.95, .06, bc); malha(caixa(1.32, .2, .09, .02), '#2f9bff', -.75, 2.5, .06, bc); congela(bc); const p = W.jp = pessoa({ roupa: '#19a974', faixa: '#ffe04a', cabelo: '#4a2a18', barba: true }, j); p.position.set(.45, .46, .1); p.scale.setScalar(.92); p.rotation.y = -.5;
  W.peixes = [['#ff8a1f', '#ffd21f', 4.4, 1.6, 0], ['#ff5fa2', '#ffd1e4', 3.6, 4, 2.2], ['#8d4bff', '#d8c2ff', -3.4, 4.4, 3.7], ['#ffd21f', '#ff8a1f', 6.6, -1, 5]].map(([a, b, x, z, f]) => { const q = grupo(x, 0, z), o = peixe(a, b, q); o.scale.setScalar(1.25); return { q, o, f }; });
  W.gaivotas = [0, 1, 2].map((k) => { const q = grupo(0, 0, 0), a = [-1, 1].map((l) => { const s = grupo(0, 0, 0, q), w = malha(caixa(.8, .05, .26, .02), '#ffffff', l * .4, 0, 0, s); w.castShadow = false; return s; }); malha(bola(.16, 10, 8), '#ffffff', 0, 0, 0, q).scale.z = 1.8; return { q, a, k }; });
  if (esc) { const l = malha(bola(2.6, 24, 16), brilho('#fff3c4', 1.2), 15, 19, -60); l.castShadow = false; }
}
let pisca = 0;
function vidaMar(dt, t, f) {
  const p = f.puxa, s = Math.sin(t * 1.5); W.bal.position.y = s * .09 + f.pulo; W.bal.rotation.z = Math.sin(t * 1.1) * .025; W.bal.rotation.x = f.giroX; const k = 1 + p * .07 * Math.sin(t * 26) * .5 + p * .06; W.corpo.scale.set(1 + p * .1, 1, 1 + p * .04); W.corpo.position.x = p * Math.sin(t * 34) * .04;
  salto.y = W.bal.position.y; vidroG.position.y = YG + salto.y; W.nad.forEach((n, i) => { n.rotation.z = (i ? -1 : 1) * (.15 + Math.sin(t * (2 + f.festa * 9 + p * 8)) * (.22 + f.festa * .5 + p * .3)); }); W.cauda.rotation.x = Math.sin(t * 1.8) * .1; W.cauda.rotation.y = Math.sin(t * 1.3) * .12;
  pisca -= dt; if (pisca < -.13) pisca = ale(1.8, 4.6); const fe = pisca < 0 ? .08 : p > .3 ? .55 + .12 * Math.sin(t * 20) : 1; W.olhos.forEach((o, i) => { o.scale.y = amort(o.scale.y, fe, 22, dt); o.userData.pup.position.x = Math.sin(t * .7) * .06; o.userData.pup.position.y = f.sopra * .14; });
  const ab = Math.max(f.sopra, f.festa * (.6 + .3 * Math.sin(t * 8))); W.boca.scale.set(.42 + ab * .28, .04 + ab * .42, .36); W.lingua.scale.set(.26 + ab * .2, .03 + ab * .2, .28); W.boca.visible = W.lingua.visible = ab > .06; W.riso.visible = ab <= .06 && p < .3;
  W.jatoH = amort(W.jatoH, f.sopra > .1 ? 6.2 : p > .1 ? 1.6 + Math.sin(t * 17) * .4 : 0, 9, dt); W.jato.visible = W.jatoH > .1; W.jato.scale.set(1 + f.sopra * .5, W.jatoH, 1 + f.sopra * .5); W.jato.position.y = 2.4 + W.jatoH / 2;
  if (p > .2 && Math.random() < dt * 40) solta(V(ale(-.4, .4), YG + RG + .5 + salto.y, ale(-.4, .4)), { vx: ale(-1, 1), vz: ale(-1, 1), vy: ale(1.5, 4), g: 9, cor: de(['#ffffff', '#d9fbff']), r: ale(.05, .12), vida: .8, cresce: 1 });
  if (f.sopra > .15) for (let i = 0; i < 3; i++) { const a = ale(0, 6.28), v = ale(1.2, 3.4); solta(V(0, 2.4 + W.jatoH + salto.y, 0), { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: ale(1, 4), g: 11, cor: de(['#ffffff', '#d9fbff', '#9eeeff']), r: ale(.12, .3), vida: ale(.8, 1.3), cresce: 1, atrito: 1 }); }
  W.jonas.position.y = Math.sin(t * 1.5 + 1) * .1; W.jonas.rotation.z = Math.sin(t * 1.2) * .06; W.jp.userData.bracos.forEach((b, i) => { const al = f.festa > .1 || p > .1; b.rotation.x = amort(b.rotation.x, al ? -2.8 + Math.sin(t * 13 + i) * .35 : i ? -2.5 + Math.sin(t * 5) * .4 : -.2, 8, dt); }); W.jp.position.y = .46 + (f.festa > .1 ? Math.abs(Math.sin(t * 7)) * .5 : 0);
  W.peixes.forEach(({ q, o, f: fs }, i) => { const per = f.festa > .1 ? 1.5 : 5.5, u = ((t + fs) % per) / Math.min(per, 1.5); if (u < 1) { o.visible = true; o.position.set((u - .5) * 2.6, Math.sin(u * PI) * 2.3 - .3, 0); o.rotation.z = (.5 - u) * 2.2; o.userData.rabo.rotation.y = Math.sin(t * 20) * .5; if (u < .05 && Math.random() < .5) respinga(q.position.x - 1.2, q.position.z); if (u > .95 && Math.random() < .5) respinga(q.position.x + 1.2, q.position.z); } else o.visible = false; });
  W.gaivotas.forEach(({ q, a, k }) => { const v = t * .22 + k * 2.1; q.position.set(Math.cos(v) * (9 + k * 2), 7 + k + Math.sin(t + k) * .3, Math.sin(v) * 8 - 8); q.rotation.y = -v; a[0].rotation.z = Math.sin(t * 7 + k) * .5; a[1].rotation.z = -a[0].rotation.z; }); W.nuvens.forEach((n, i) => { n.position.x += dt * .25; if (n.position.x > 44) n.position.x = -44; });
}
const respinga = (x, z) => { for (let i = 0; i < 6; i++) solta(V(x, .1, z), { vx: ale(-1, 1), vz: ale(-1, 1), vy: ale(2, 4), g: 11, cor: de(['#ffffff', '#d9fbff']), r: ale(.07, .15), vida: .7, cresce: 1 }); };

// ---------------- adulto: o salão dos vitrais
function vitral(k) { const { c, x, t } = tela2(384, 768), P = [['#7c1f2e', '#b8382f', '#e08a2c', '#f4c95a'], ['#143f78', '#1f6fae', '#3fa3c8', '#f0d08c'], ['#1c5a3c', '#2e8b57', '#8cc26a', '#f0d08c']][k], w = c.width, h = c.height, cx = w / 2, cy = h * .4; x.fillStyle = P[0]; x.fillRect(0, 0, w, h); x.lineWidth = 7; x.strokeStyle = '#17110a';
  for (let r = 6; r > 0; r--) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + (r % 2) * .196, R1 = r * 100, f = P[Math.floor(acaso(i * 7 + r * 13 + k * 31) * 3.4) % 4]; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R1, a, a + .3927); x.closePath(); x.fillStyle = f; x.fill(); x.stroke(); }
  x.beginPath(); x.arc(cx, cy, 104, 0, 7); x.fillStyle = '#fff3cf'; x.fill(); x.stroke(); x.fillStyle = k === 1 ? '#b8382f' : '#c98a1c'; x.lineWidth = 6;
  if (k === 1) { x.fillRect(cx - 14, cy - 76, 28, 152); x.strokeRect(cx - 14, cy - 76, 28, 152); x.fillRect(cx - 48, cy - 40, 96, 26); x.strokeRect(cx - 48, cy - 40, 96, 26); x.fillRect(cx - 12, cy - 42, 24, 30); }
  else if (k === 0) { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(cx - 66, cy + 8); x.quadraticCurveTo(cx - 30, cy + 46, cx + 26, cy + 26); x.quadraticCurveTo(cx + 44, cy + 6, cx + 48, cy - 16); x.lineTo(cx + 70, cy - 24); x.lineTo(cx + 46, cy - 38); x.quadraticCurveTo(cx + 22, cy - 40, cx + 14, cy - 12); x.quadraticCurveTo(cx - 6, cy - 62, cx - 46, cy - 70); x.quadraticCurveTo(cx - 40, cy - 20, cx - 22, cy - 2); x.closePath(); x.fill(); x.stroke(); }
  else { x.beginPath(); x.moveTo(cx - 74, cy); x.quadraticCurveTo(cx - 10, cy - 62, cx + 44, cy); x.lineTo(cx + 78, cy - 34); x.lineTo(cx + 78, cy + 34); x.lineTo(cx + 44, cy); x.quadraticCurveTo(cx - 10, cy + 62, cx - 74, cy); x.closePath(); x.fill(); x.stroke(); }
  t.needsUpdate = true; return t; }
const raio = (() => { const { x, t } = tela2(64, 128), d = x.createImageData(64, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const v = Math.sin((i + .5) / 64 * PI) ** 1.6 * Math.sin((j + .5) / 128 * PI) ** .8 * 255, k = (j * 64 + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); return t; })();
function salao() {
  const esc = temaB === 'escuro', cla = temaB === 'claro', par = cla ? '#e9dcba' : esc ? '#1b2a2c' : '#17655c', pil = cla ? '#fffaf0' : esc ? '#3a4a4c' : '#efe2c2', chao = cla ? '#f3e8ce' : esc ? '#111a1b' : '#0f4a44'; ceu = 'dia';
  ambiente({ alto: par, baixo: par, f: cla ? 2 : 1.8, h: cla ? 1.7 : esc ? .85 : 1.15, chao: cla ? '#e8d6a8' : '#5b4a2a', pos: [-6, 13, 11], sol: '#ffe6b8' });
  const piso = tela2(1024, 1024), x = piso.x; x.fillStyle = chao; x.fillRect(0, 0, 1024, 1024); const cl = cla ? '#d8bd7e' : '#c99a4a'; x.strokeStyle = cl; x.lineWidth = 3; x.globalAlpha = .35; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 1024); x.moveTo(0, i * 64); x.lineTo(1024, i * 64); x.stroke(); } x.globalAlpha = 1; x.translate(512, 512); for (const [r, l] of [[250, 10], [230, 3], [120, 4]]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.lineWidth = l; x.stroke(); } for (let i = 0; i < 16; i++) { x.rotate(PI / 8); x.beginPath(); x.moveTo(0, -122); x.lineTo(20, -170); x.lineTo(0, -226); x.lineTo(-20, -170); x.closePath(); x.fillStyle = i % 2 ? cl : '#8a4a28'; x.globalAlpha = .85; x.fill(); }
  const ch = malha(new THREE.PlaneGeometry(30, 30).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: piso.t, roughness: .32, metalness: .1, envMap: reflexo(), envMapIntensity: .5 }), 0, 0, 1); ch.castShadow = false;
  const fx = grupo(0, 0, 0); malha(caixa(44, 18, .6, .02), par, 0, 9, -8.4, fx); malha(caixa(44, 1.2, .3, .02), cla ? '#c9a868' : '#5e2e17', 0, .6, -8, fx); for (const sx of [-1, 1]) for (const [px, pz] of [[3.35, -7.2], [10.2, -7.2], [13, -1]]) { malha(cil(.5, .56, 9, 20), pil, sx * px, 5, pz, fx); malha(caixa(1.5, .5, 1.5, .05), pil, sx * px, .4, pz, fx); }
  // mesa
  malha(caixa(5, .26, 2.7, .08), '#6b3419', 0, 1.2, .25, fx); malha(caixa(4.6, .95, 2.3, .04), '#7f1f28', 0, .6, .25, fx); for (let k = 0; k < 11; k++) malha(cil(.12, .15, .95, 10), k % 2 ? '#8f2832' : '#7f1f28', -2.2 + k * .44, .58, 1.42, fx);
  // cortinas dos lados
  for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) malha(cil(.3, .36, 11, 10), k % 2 ? '#8f2832' : '#741a24', sx * (15.5 + k * .5), 5.5, -3 + k * .5, fx); congela(fx);
  const arco = (l, h) => { const s = new THREE.Shape(); s.moveTo(-l, 0); s.lineTo(-l, h - l); s.absarc(0, h - l, l, PI, 0, true); s.lineTo(l, 0); s.closePath(); return s; }; W.vit = [];
  [-6.8, 0, 6.8].forEach((X, k) => { const l = 1.75, h = 7, g = new THREE.ShapeGeometry(arco(l, h), 24), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + l) / (2 * l), p.getY(i) / h); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: vitral(k), color: '#ffffff', fog: false })); o.position.set(X, 1.7, -8.05); palco.add(o); W.vit.push(o); const lz = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 13), new THREE.MeshBasicMaterial({ map: raio, color: ['#ffb070', '#9fd4ff', '#c6f0a0'][k], transparent: true, opacity: cla ? .1 : .13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); lz.position.set(X * .9, 3, -4); lz.rotation.x = .75; palco.add(lz); (W.raios ||= []).push(lz); });
  const pt = (l, h) => { const a = []; for (let i = 0; i <= 4; i++) a.push(V(-l, i / 4 * (h - l), 0)); for (let i = 1; i < 16; i++) a.push(V(-Math.cos(i / 16 * PI) * l, h - l + Math.sin(i / 16 * PI) * l, 0)); for (let i = 4; i >= 0; i--) a.push(V(l, i / 4 * (h - l), 0)); return new THREE.CatmullRomCurve3(a); };
  ouroDe((q) => { for (const X of [-6.8, 0, 6.8]) { malha(new THREE.TubeGeometry(pt(1.8, 7.05), 70, .13, 8), '#fff', X, 1.68, -7.98, q); malha(caixa(4.1, .24, .5, .05), '#fff', X, 1.6, -7.9, q); } for (const sx of [-1, 1]) for (const [px, pz] of [[3.35, -7.2], [10.2, -7.2], [13, -1]]) { malha(cil(.72, .5, .5, 20), '#fff', sx * px, 9.3, pz, q); const t = malha(new THREE.TorusGeometry(.56, .09, 8, 24), '#fff', sx * px, .85, pz, q); t.rotation.x = PI / 2; } malha(caixa(5.06, .06, 2.76, .02), '#fff', 0, 1.09, .25, q);
    for (const sx of [-1, 1]) { malha(cil(.1, .14, 2.4, 14), '#fff', sx * 1.95, 2.45, 0, q); malha(cil(.36, .44, .16, 20), '#fff', sx * 1.95, 1.4, 0, q); malha(bola(.2), '#fff', sx * 1.95, YG, 0, q); }
    for (const sx of [-1, 1]) { const r = malha(cil(.055, .055, 2.1, 8), '#fff', sx * .19, 1.82, 1.32, q); r.rotation.x = 1.19; } malha(new THREE.TorusGeometry(.34, .06, 8, 26), '#fff', 0, 1.5, 2.42, q).rotation.x = PI / 2;
    for (const sx of [-1, 1]) { const X = sx * 2.2; malha(cil(.05, .16, .9, 10), '#fff', X, 1.75, 1.05, q); } }, palco);
  // globo de ouro que gira
  W.gaiola = grupo(0, YG, 0); ouroDe((q) => { for (let k = 0; k < 9; k++) { const t = malha(new THREE.TorusGeometry(RG + .06, .022, 6, 56), '#fff', 0, 0, 0, q); t.rotation.set(k / 9 * PI, PI / 2, 0, 'YXZ'); t.rotation.set(0, 0, 0); t.rotation.y = PI / 2; const h = grupo(0, 0, 0, q); h.rotation.x = k / 9 * PI; const u = malha(new THREE.TorusGeometry(RG + .06, .022, 6, 56), '#fff', 0, 0, 0, h); u.rotation.x = PI / 2; q.remove(t); } for (const [y, r] of [[0, 1], [.75, .87], [-.75, .87]]) { const t = malha(new THREE.TorusGeometry((RG + .06) * r, .045, 8, 56), '#fff', y, 0, 0, q); t.rotation.y = PI / 2; } for (const s of [-1, 1]) { const e = malha(cil(.26, .26, .14, 20), '#fff', s * (RG + .1), 0, 0, q); e.rotation.z = PI / 2; const f = malha(cil(.07, .07, .5, 12), '#fff', s * (RG + .32), 0, 0, q); f.rotation.z = PI / 2; } }, W.gaiola);
  W.mani = grupo(2.28, YG, 0); ouroDe((q) => { malha(cil(.05, .05, .7, 10), '#fff', 0, -.35, 0, q); malha(bola(.12), '#fff', 0, 0, 0, q); const e = malha(cil(.05, .05, .44, 10), '#fff', -.2, 0, 0, q); e.rotation.z = PI / 2; }, W.mani); const cabo = malha(cil(.1, .1, .42, 14), '#7a3f22', .2, -.7, 0, W.mani); cabo.rotation.z = PI / 2;
  // velas e quem apresenta
  W.velas = []; for (const [vx, vy, vz] of [[-2.2, 2.2, 1.05], [2.2, 2.2, 1.05]]) { malha(cil(.1, .11, .5, 12), '#fff8e6', vx, vy + .22, vz); const f = malha(cone(.075, .26, 8), brilho('#ff9d2e', 1.1), vx, vy + .62, vz); f.castShadow = false; W.velas.push(f); }
  const lus = W.lustre = grupo(0, 9.6, -2.5); ouroDe((q) => { malha(cil(.05, .05, 5, 8), '#fff', 0, 2.4, 0, q); for (const [r, y] of [[1.7, 0], [1, .75]]) { const t = malha(new THREE.TorusGeometry(r, .07, 8, 44), '#fff', 0, y, 0, q); t.rotation.x = PI / 2; } malha(bola(.3), '#fff', 0, -.25, 0, q); }, lus); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, f = malha(cone(.09, .32, 8), brilho('#ffb04a', 1.1), Math.cos(a) * 1.7, .3, Math.sin(a) * 1.7, lus); f.castShadow = false; W.velas.push(f); }
  const p = W.ap = pessoa({ roupa: '#20304e', faixa: '#d9b26a', pele: '#c98a5c', cabelo: '#241611' }); p.position.set(3.75, .02, -.75); p.rotation.y = -.3; malha(caixa(.3, .1, .1, .03), '#ffffff', 0, 1.33, .2, p.userData.corpo); malha(caixa(.1, .42, .05, .02), '#b3201a', 0, 1.1, .3, p.userData.corpo).rotation.x = -.22; p.scale.setScalar(1.75);
}
function vidaSalao(dt, t, f) {
  velG = amort(velG, .22 + f.puxa * 9 + f.festa * 5, 3, dt); giroG += velG * dt; W.gaiola.rotation.x = -giroG; W.mani.rotation.x = -giroG; salto.y = 0;
  W.velas.forEach((v, k) => v.scale.set(1 + Math.sin(t * 9 + k) * .1, 1 + Math.sin(t * 12 + k * 2) * .18, 1)); W.lustre.rotation.y = t * .08; W.raios.forEach((r, k) => { r.material.opacity = (temaB === 'claro' ? .1 : .2) + Math.sin(t * .8 + k * 2) * .03 + f.festa * .12; }); W.vit.forEach((v, k) => v.material.color.setScalar(.88 + Math.sin(t * .7 + k) * .06 + f.festa * .2));
  const u = W.ap.userData, a = f.puxa > .1; u.bracos[0].rotation.x = amort(u.bracos[0].rotation.x, f.festa > .1 ? -2.8 : a ? -1.35 + Math.sin(giroG) * .5 : -.75, 10, dt); u.bracos[1].rotation.x = amort(u.bracos[1].rotation.x, f.festa > .1 ? -2.8 + Math.sin(t * 10) * .3 : f.sopra > .1 ? -2.2 : .05, 8, dt); u.cabeca.rotation.y = Math.sin(t * .6) * .25 - .25; W.ap.position.y = .02 + (f.festa > .1 ? Math.abs(Math.sin(t * 6)) * .3 : 0); u.corpo.rotation.z = a ? Math.sin(giroG) * .04 : Math.sin(t * 1.4) * .012;
}

// ---------------- monta o mundo do modo escolhido
function monta() {
  modoB = raiz.dataset.modo === 'infantil' ? 'infantil' : 'adulto'; temaB = raiz.dataset.tema || 'medio'; cena.remove(palco); palco.traverse((o) => { if (o.isMesh && o.geometry && !Object.values(geos).includes(o.geometry)) o.geometry.dispose(); }); palco = new THREE.Group(); cena.add(palco); W = {}; cena.fog = null;
  ouroMat.envMap = bolaMat.envMap = grandeMat.envMap = reflexo(); for (let n = 1; n <= 75; n++) rosto(atlas.x, n, ((n - 1) % 8) * 256, Math.floor((n - 1) / 8) * 128, 256, 128); atlas.t.needsUpdate = true; const g = numG; numG = 0; if (g) pinta(g);
  (inf() ? mar : salao)(); vidroG.visible = inf(); vidroG.position.y = YG; dorme = 3; mundoOk = true;
}

// ---------------- direção: globo no lado da tela; no sorteio a câmera entra e a bola vem até a frente
const E = { fase: 'parado', t: 0, foco: 0, alvoF: 0, puxa: 0, sopra: 0, festa: 0, pulo: 0, giroX: 0, n: 0, voo: 1, zoom: 1, olhoY: 2.75, some: 0, tFesta: 0, slot: { x: 0, y: 0, d: 1 } };
const cinema = (l) => document.body.classList.toggle('cinema', l && !calmo), reg = { x: 0, y: 0, w: 1, h: 1 }, pB = V(), pF = V(), dr = V(), fr = V();
const ancora = () => document.querySelector('.maquina');
const facil = (k) => k * k * (3 - 2 * k);
function fase(f) { E.fase = f; E.t = 0; }
function direcao(dt, t) {
  E.t += dt; const L = innerWidth, A = innerHeight, an = ancora(), r = an && an.getBoundingClientRect();
  if (E.fase === 'gira' && E.t > 12) { fase('parado'); cinema(false); E.alvoF = 0; }
  if (E.fase === 'sai') { E.voo = Math.min(1, E.t / (inf() ? 1.05 : 1.2)); if (E.t > 2.75) { fase('parado'); E.alvoF = 0; cinema(false); } }
  if (E.fase === 'festa' && E.t > 5.2) { fase('parado'); E.alvoF = 0; cinema(false); }
  E.puxa = amort(E.puxa, E.fase === 'gira' ? 1 : 0, 6, dt); forca = E.fase === 'gira' ? Math.min(1, E.t * 3) : E.fase === 'festa' ? .8 : E.fase === 'sai' && E.t < .35 ? .7 : 0; E.sopra = amort(E.sopra, E.fase === 'sai' && E.t < .75 ? 1 : 0, 12, dt); E.tFesta = Math.max(0, E.tFesta - dt); E.festa = amort(E.festa, E.tFesta > 0 ? 1 : 0, 4, dt);
  if (E.tFesta > 0 && inf()) { const u = ((9 - E.tFesta) % 2.2) / 1.3; E.pulo = u < 1 ? Math.sin(u * PI) * 2.4 : 0; E.giroX = u < 1 ? Math.sin(u * PI * 2) * .22 : 0; } else { E.pulo = amort(E.pulo, 0, 5, dt); E.giroX = amort(E.giroX, 0, 5, dt); }
  if (E.tFesta > 0 && Math.random() < dt * 34) { const c = inf() ? CORES.infantil.concat('#ffc91f', '#ffffff') : ['#f0d08c', '#c99a4a', '#fff4cf', '#9c2f2b']; solta(V(ale(-6, 6), ale(7, 9), ale(-2, 4)), { vx: ale(-.6, .6), vy: -1, vz: ale(-.4, .4), g: 2.4, cor: de(c), r: ale(.08, .17), vida: ale(2, 3), cresce: 1, atrito: .99 }); }
  // a foca da câmera sai do quadro do globo para a tela toda
  E.foco = calmo ? 0 : amort(E.foco, E.alvoF, E.alvoF ? 5.5 : 4, dt); if (E.foco < .002 && !E.alvoF) E.foco = 0; const k = E.foco, tem = E.n && E.fase !== 'gira' && E.fase !== 'festa';
  const base = r && r.width > 10 ? r : { left: 0, top: A * .12, width: L, height: A * .76 }, ty = lim(base.top, -A * .4, A), tall = base.height > base.width * .95, dB = tall ? Math.min(base.width * .56, base.height * .46) : Math.min(base.height * .62, base.width * .5);
  // no quadro: globo em cima, bola embaixo (ou ao lado, em tela larga)
  E.some = amort(E.some, tem ? 1 : 0, 5, dt); const sm = E.some, hx = tall ? 0 : base.width * .22 * sm, mh = tall ? base.height * mix(1, .7, sm) : base.height;
  const gh = E.fase === 'festa' && document.querySelector('.ganhador'), gb2 = gh ? gh.getBoundingClientRect().bottom : 0, tp = gb2 > 0 && gb2 < A * .62 ? gb2 : 0; E.tp = amort(E.tp || 0, tp, 5, dt);
  const cx = mix(base.left + base.width / 2 - hx, L / 2, k), cy = mix(ty + mh / 2, E.tp + (A - E.tp) * .5, k), rw = mix(base.width * (tall ? 1 : mix(1, .62, sm)), L * .98, k), rh = mix(mh, (A - E.tp) * .9, k);
  const larg = inf() ? 5.9 : 5.6, alt = 5.9; E.zoom = amort(E.zoom, E.fase === 'gira' ? .56 : E.fase === 'festa' ? 1.32 : 1, E.fase === 'gira' ? 2 : 3.2, dt); E.olhoY = amort(E.olhoY, E.fase === 'gira' ? 3.35 : E.fase === 'festa' ? 3.4 : 2.7, 3, dt);
  const dist = Math.max(alt / rh, larg / rw) * A / (2 * TG) * E.zoom, ya = Math.sin(t * .23) * .16 + (E.fase === 'gira' ? Math.sin(E.t * .9) * .35 : 0) * k, pt = inf() ? .13 + Math.sin(t * .31) * .02 : .1 + Math.sin(t * .31) * .02;
  cam.position.set(Math.sin(ya) * Math.cos(pt) * dist, Math.max(.7, E.olhoY + Math.sin(pt) * dist), Math.cos(ya) * Math.cos(pt) * dist); cam.lookAt(0, E.olhoY, 0); if (tremor > 0) { tremor = Math.max(0, tremor - dt); cam.position.x += Math.sin(t * 90) * tremor * .3; cam.position.y += Math.cos(t * 77) * tremor * .3; }
  cam.setViewOffset(L, A, Math.round(L / 2 - cx), Math.round(A / 2 - cy), L, A); cam.updateMatrixWorld();
  // a bola sorteada
  grande.visible = E.n > 0 && (!!r || k > .02) && !document.body.classList.contains('tela-sala') && E.fase !== 'gira' && sm > .01 && (E.fase !== 'festa' || sm > .05); if (grande.visible) {
    const dF = Math.min(L * .8, A * .66), bx = tall ? base.left + base.width * .5 + (base.width - dB) * .4 : Math.min(base.left + base.width - dB / 2, base.left + base.width / 2 - base.width * .22 + mh * .5 + dB * .6), by = tall ? ty + base.height - dB / 2 : ty + base.height / 2, X = mix(bx, L / 2, k), Y = mix(by, A * .53, k), D = mix(dB, dF, facil(k)), prof = Math.min(4.6, dist * .45);
    dr.set(X / L * 2 - 1, 1 - Y / A * 2, .5).unproject(cam).sub(cam.position).normalize(); cam.getWorldDirection(fr); pF.copy(cam.position).addScaledVector(dr, prof / dr.dot(fr)); const esc = prof * TG * D / A * (E.fase === 'festa' ? sm : 1); let u = E.voo, giro = 0;
    if (u < 1) { if (inf()) { const a = V(0, YG + RG + .5 + salto.y, 0); u = facil(u); pB.lerpVectors(a, pF, Math.pow(u, 1.5)); pB.y += Math.sin(u * PI) * 1.5; giro = (1 - u) * 11; grande.scale.setScalar(mix(RB, esc, Math.pow(u, 1.8))); } else { const c = u / .45; if (c < 1) { pB.lerpVectors(V(0, 2.32, .45), V(0, 1.78, 2.4), c * c); giro = c * c * 9; grande.scale.setScalar(RB); } else { const e = facil((u - .45) / .55); pB.lerpVectors(V(0, 1.78, 2.4), pF, e); pB.y += Math.sin(e * PI) * .9; giro = 9 + e * 3.566; grande.scale.setScalar(mix(RB, esc, Math.pow(e, 1.4))); } } grande.position.copy(pB); }
    else { grande.position.copy(pF); const c = E.fase === 'sai' ? 1 + Math.max(0, 1 - (E.t - 1.1) * 3.2) * .12 * Math.sin((E.t - 1.1) * 22) : 1; grande.scale.setScalar(esc * c); giro = Math.sin(t * .8) * .1; }
    grande.lookAt(cam.position); grande.rotateX(E.voo < 1 ? giro : 0); grande.rotateY(E.voo < 1 ? 0 : giro); }
}
let tremor = 0; function treme(v) { tremor = Math.max(tremor, v); }

// ---------------- laço: 60 quadros no sorteio, menos quando está parado; baixa a qualidade se precisar
let ligado = false, ult = 0, t0 = 0, soma = 0, qtdQ = 0, larguraA = '', lento = 0;
const querCena = () => { const h = (location.hash || '#inicio').slice(1).split('/')[0]; return !document.hidden && (h === 'inicio' || h === '' || h === 'sala') && !document.querySelector('.escolha'); };
function tamanho() { const l = innerWidth + 'x' + innerHeight + 'x' + dpr; if (l !== larguraA) { larguraA = l; R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.near = .3; cam.far = 340; } }
function quadro(dt, t) { tamanho(); T.value = t; tique(dt, t); direcao(dt, t); (inf() ? vidaMar : vidaSalao)(dt, t, E); fisica(dt, t); moveParticulas(dt); R.render(cena, cam); }
function laco(agora) {
  if (!viva) return; requestAnimationFrame(laco); const q = querCena(); if (raiz.classList.contains('tres') !== q && mundoOk) raiz.classList.toggle('tres', q); if (!q) { ult = 0; return; }
  if (raiz.dataset.modo !== modoB && !(modoB === 'adulto' && raiz.dataset.modo !== 'infantil') || (raiz.dataset.tema || 'medio') !== temaB) { monta(); ult = 0; }
  const calma = E.fase === 'parado' && !E.foco && !E.tFesta, fechado = document.body.classList.contains('tela-sala'); if (ult && agora - ult < (fechado ? 60 : calma ? 30 : 0)) return; const bruto = ult ? (agora - ult) / 1000 : .016; ult = agora; const dt = Math.min(.05, bruto); t0 += dt; quadro(dt, t0);
  // medição: só conta quadros seguidos do sorteio ou da tela parada
  if (!window.__B3TESTE && bruto < 1) { soma += bruto; if (++qtdQ >= 24) { const m = soma / qtdQ; soma = qtdQ = 0; if (m > (calma ? .06 : .042) && !fechado) { if (dpr > .8) { dpr = Math.max(.75, dpr * .75); lento = 0; if (dpr < 1) sol.shadow.mapSize.set(512, 512); } else if (m > .1 && ++lento >= 3) desiste(); } else lento = 0; } }
}
function desiste() { if (!viva) return; viva = false; raiz.classList.remove('tres'); cinema(false); tela.remove(); window.CENA3 = null; try { R.dispose(); } catch (e) {} }
tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); desiste(); });

window.CENA3 = {
  // bolas que já saíram ficam fora do globo; a última aparece grande, sem filme
  bolas(s, semFilme) { B.forEach((b) => { const on = !s.includes(b.n); if (on && !b.on) { b.p.set(ale(-.5, .5), ale(.2, .9), ale(-.5, .5)); b.v.set(0, 0, 0); dorme = 3; } b.on = on; }); if (semFilme) { const n = s[s.length - 1] || 0; E.n = n; if (n) { pinta(n); E.voo = 1; } } dorme = Math.max(dorme, .5); },
  gira(comSom) { if (E.fase === 'gira') return; som.on = !!comSom; if (comSom) som.abre(); fase('gira'); E.alvoF = 1; cinema(true); if (inf()) { som.tom(70, 210, 1.5, 'sine', .3); for (let i = 0; i < 7; i++) som.tom(ale(260, 420), ale(500, 800), .12, 'sine', .08, i * .2 + .1); } else for (let i = 0; i < 12; i++) som.chiado(2600, 1400, .05, .1, 'bandpass', i * .13); },
  sai(n, s) { pinta(n); E.n = n; const antes = E.fase === 'gira'; this.bolas(s, false); E.voo = calmo ? 1 : 0; fase(calmo ? 'parado' : 'sai'); if (!antes) E.t = -.25; if (!calmo) { E.alvoF = 1; cinema(true); } E.some = 1; if (inf()) { som.agua(); som.tom(240, 980, .4, 'triangle', .16); treme(.35); } else som.golf(); },
  para() { fase('parado'); E.alvoF = 0; cinema(false); },
  festa() { E.tFesta = 9; if (calmo) return; fase('festa'); E.alvoF = 1; cinema(true); },
  estado: () => ({ fase: E.fase, foco: +E.foco.toFixed(2), n: E.n, dentro: B.filter((b) => b.on).length, viva, modoB, temaB, dpr }), _passo: (dt) => { t0 += dt; quadro(dt, t0); }, _E: E, _R: R
};
Promise.all(['400 40px Chango', '400 40px Limelight', '700 40px "Josefin Sans"'].map((f) => document.fonts.load(f, 'BINGO 0123456789').catch(() => {}))).then(() => { monta(); tamanho(); quadro(.016, 0); if (querCena()) raiz.classList.add('tres'); requestAnimationFrame(laco); window.dispatchEvent(new Event('cena3pronta')); }).catch((e) => { console.error(e); desiste(); });
