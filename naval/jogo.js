/* RMD Batalha Naval 3D: sozinho contra a máquina ou com outras pessoas pela internet. */
import * as THREE from './three.module.min.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const $ = (s) => document.querySelector(s), V = (x, y, z) => new THREE.Vector3(x, y, z);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, TESTE = location.hash === '#teste';
const N = 8, ZI = -7, ZM = 7, TAM = [4, 3, 3, 2], LETRAS = 'ABCDEFGH';
const guarda = (k, v) => { try { if (v === undefined) return localStorage.getItem('naval3d_' + k); localStorage.setItem('naval3d_' + k, v); } catch { return null; } };

// ------------------------------------------------------------------ cena
const tela = $('#mar'); let R;
try { R = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('#erro').hidden = false; $('#menu').hidden = true; throw e; }
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; let dpr = Math.min(devicePixelRatio || 1, 2); R.setPixelRatio(dpr);
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, .1, 400);
const ceuLuz = new THREE.HemisphereLight(0xffffff, 0x3fc0e0, 2), sol = new THREE.DirectionalLight(0xffffff, 2.6);
sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 20, bottom: -20, near: 1, far: 70 }); sol.shadow.bias = -.002; sol.shadow.normalBias = .04;
cena.add(ceuLuz, sol, sol.target); sol.target.position.set(0, 0, -1);

const CEUS = {
  dia: { alto: '#1690ea', baixo: '#b9f1ff', fundo: '#0a86c9', raso: '#25cfe0', espuma: '#d9fffb', nuvem: '#ffffff', sol: [10, 24, 8], cor: '#fff6df', f: 2.1, h: 1.55, chao: '#6fb7ff' },
  tarde: { alto: '#7b3fb8', baixo: '#ffc06a', fundo: '#8a3f9c', raso: '#ff8a72', espuma: '#ffe9b0', nuvem: '#ffe3d6', sol: [-14, 15, 4], cor: '#ffc987', f: 2.3, h: 1.4, chao: '#c06ab8' },
  noite: { alto: '#0b1550', baixo: '#3f5fc4', fundo: '#0c1f63', raso: '#1b63b8', espuma: '#8fe3ff', nuvem: '#c9d6ff', sol: [8, 22, -6], cor: '#cfe0ff', f: 1.7, h: 1.35, chao: '#3a55c0' }
};
const U = { t: { value: 0 }, fundo: { value: new THREE.Color() }, raso: { value: new THREE.Color() }, espuma: { value: new THREE.Color() }, baixo: { value: new THREE.Color() }, alto: { value: new THREE.Color() }, estrela: { value: 0 } };
const agua = new THREE.Mesh(new THREE.PlaneGeometry(320, 320).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: U, vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: `uniform float t; uniform vec3 fundo,raso,espuma,baixo; varying vec3 w;
  vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
  float bolhas(vec2 p){ vec2 i=floor(p),f=fract(p); float a=8.,b=8.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),o=h2(i+g); o=.5+.42*sin(t*.9+6.283*o); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }
  void main(){ vec2 p=w.xz; vec2 q=p*.8+vec2(sin(p.y*.3+t*.5),cos(p.x*.26+t*.4))*.16; float e=bolhas(q); float d=min(length(max(abs(p-vec2(0.,-7.))-4.,0.)),length(max(abs(p-vec2(0.,7.))-4.,0.)));
    vec3 c=mix(raso,fundo,smoothstep(0.,17.,d)*.85); c=mix(c,espuma,(1.-smoothstep(.02,.09,e))*mix(.36,.1,smoothstep(2.,24.,d))); c=mix(c,fundo,(1.-smoothstep(.0,.5,e))*.1+.10*(.5+.5*sin(p.x*.55+p.y*.8+t*.9)));
    c=mix(c,baixo,smoothstep(38.,120.,length(w-cameraPosition))); gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }` })); cena.add(agua);
const abobada = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 alto,baixo; uniform float estrela; varying vec3 w; void main(){ vec3 d=normalize(w); vec3 c=mix(baixo,alto,smoothstep(0.,.55,d.y)); vec2 g=floor(d.xz*90.); float s=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5); c+=estrela*step(.985,s)*step(.12,d.y); gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); cena.add(abobada);

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, metalness: 0, ...o });
const malha = (g, m, x = 0, y = 0, z = 0, pai) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (pai) pai.add(o); return o; };
const caixa = (w, h, d, r = .06) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), cil = (a, b, h, s = 18) => new THREE.CylinderGeometry(a, b, h, s), bola = (r, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b);
const M = { branco: mat('#ffffff'), aco: mat('#dfe9f2'), escuro: mat('#22395e'), vidro: mat('#5ad4ff', { roughness: .15 }), madeira: mat('#e8b06a'), verm: mat('#ff4d3d'), amar: mat('#ffcf33'), azul: mat('#2577ff'), roxo: mat('#7a3ff2'), roxo2: mat('#4b1fa8'), verde: mat('#4fd65a'), areia: mat('#ffe2a0', { roughness: .9 }), tronco: mat('#a8683a', { roughness: .9 }), pedra: mat('#8c7f9c', { roughness: .9 }), preto: mat('#16213d'), osso: mat('#fff4d8') };

// ------------------------------------------------------------------ navios de brinquedo
function casco(n, m, faixa, w = .36) {
  const L = n - .22, s = new THREE.Shape(); s.moveTo(-L / 2 + .1, -w); s.lineTo(L / 2 - .62, -w); s.quadraticCurveTo(L / 2 - .1, -w * .86, L / 2, 0); s.quadraticCurveTo(L / 2 - .1, w * .86, L / 2 - .62, w); s.lineTo(-L / 2 + .1, w); s.quadraticCurveTo(-L / 2, w, -L / 2, w - .1); s.lineTo(-L / 2, -w + .1); s.quadraticCurveTo(-L / 2, -w, -L / 2 + .1, -w);
  const ex = (d, b) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }).rotateX(-Math.PI / 2), g = new THREE.Group();
  malha(ex(.3, .05), m, 0, -.08, 0, g); malha(ex(.07, .075), faixa, 0, .27, 0, g); const c = malha(ex(.03, .0), M.madeira, 0, .39, 0, g); c.scale.set(.93, 1, .82); return g;
}
function torre(pai, x, m, e = 1) { const t = new THREE.Group(); t.position.set(x, .44, 0); t.scale.setScalar(e); malha(cil(.19, .22, .12), M.escuro, 0, .04, 0, t); malha(caixa(.32, .18, .3, .08), m, 0, .17, 0, t); for (const z of [-.07, .07]) { const c = malha(cil(.035, .045, .42, 10), M.escuro, .3, .2, z, t); c.rotation.z = -Math.PI / 2; } pai.add(t); t.userData.torre = true; return t; }
Object.assign(M, { laranja: mat('#ff8a1f'), rosa: mat('#ff5fa2'), ciano: mat('#18c7d8'), marinho: mat('#123a9c'), vinho: mat('#b31f2e') });
const PAL = { meu: { c1: [M.verm, M.azul, M.amar, M.verm], c2: M.branco, c3: M.branco, bd: M.amar, cor: '#ff4d3d' }, polvo: { c1: M.roxo, c2: M.verde, c3: M.roxo2, bd: M.verde, cor: '#7a3ff2' }, A: { c1: M.verm, c2: M.branco, c3: M.vinho, bd: M.amar, cor: '#ff4d3d' }, B: { c1: M.azul, c2: M.branco, c3: M.marinho, bd: M.amar, cor: '#2577ff' }, p2: { c1: M.laranja, c2: M.branco, c3: M.escuro, bd: M.verm, cor: '#ff8a1f' }, p3: { c1: M.rosa, c2: M.branco, c3: M.roxo2, bd: M.amar, cor: '#ff5fa2' }, p4: { c1: M.ciano, c2: M.amar, c3: M.branco, bd: M.verm, cor: '#0fa5b5' }, p5: { c1: M.verde, c2: M.branco, c3: M.escuro, bd: M.verm, cor: '#2fae3b' } };
function navio(n, tipo, pal) {
  const c1 = Array.isArray(pal.c1) ? pal.c1[tipo] : pal.c1, c2 = pal.c2, c3 = pal.c3; let g;
  if (tipo === 2) { // submarino
    g = new THREE.Group(); const c = malha(new THREE.CapsuleGeometry(.36, n - 1, 8, 20), c1, 0, .1, 0, g); c.rotation.z = Math.PI / 2; malha(caixa(.75, .36, .36, .15), c1, -.05, .5, 0, g); malha(cil(.05, .05, .4), M.escuro, -.15, .82, 0, g); malha(caixa(.2, .1, .1, .04), M.escuro, -.09, 1.02, 0, g);
    for (const x of [.45, .85]) for (const z of [-1, 1]) { const v = malha(cil(.11, .11, .06), M.vidro, x, .2, z * .335, g); v.rotation.x = Math.PI / 2; } const h = malha(caixa(.08, .62, .14, .04), M.escuro, -n / 2 + .06, .1, 0, g); h.userData.helice = true;
  } else if (tipo === 3) { // lancha
    g = casco(n, c1, c2, .33); const v = malha(caixa(.5, .3, .46, .1), c3, -.12, .56, 0, g); const p = malha(caixa(.1, .24, .42, .04), M.vidro, .16, .56, 0, g); p.rotation.z = .4; for (const z of [-.16, .16]) malha(caixa(.24, .3, .16, .06), M.escuro, -.84, .3, z, g); malha(cil(.015, .015, .5), M.escuro, -.2, .9, 0, g); malha(caixa(.24, .15, .02, .005), M.verde, -.09, 1.06, 0, g); v.castShadow = true;
  } else {
    g = casco(n, c1, c2); const o = n === 4 ? -.15 : -.1; malha(caixa(n * .3, .3, .5, .08), c3, o, .58, 0, g); malha(caixa(n * .19, .26, .42, .08), c3, o + .1, .86, 0, g); malha(caixa(.08, .13, .36, .03), M.vidro, o + .1 + n * .095, .88, 0, g);
    for (let i = 0; i < (n === 4 ? 2 : 1); i++) { const x = o - .22 - i * .3; malha(cil(.1, .12, .38), c1, x, 1.02 - i * .16, 0, g); malha(cil(.115, .115, .08), M.escuro, x, 1.2 - i * .16, 0, g); }
    torre(g, n / 2 - .95, c3, .9); if (n === 4) torre(g, -n / 2 + .5, c3, .8).rotation.y = Math.PI; malha(cil(.02, .02, .5), M.escuro, o + .15, 1.2, 0, g); malha(caixa(.28, .17, .02, .005), pal.bd, o + .02, 1.36, 0, g);
  }
  const fora = new THREE.Group(); fora.add(g); fora.userData = { corpo: g, n, tipo }; return fora;
}
const poe = (nv, c, zb) => { const a = c[0], v = c.length > 1 && c[1] - c[0] === N, m = pos(a, zb).add(pos(c[c.length - 1], zb)).multiplyScalar(.5); nv.position.set(m.x, 0, m.z); nv.rotation.y = v ? Math.PI / 2 : 0; };
const pos = (i, zb) => V(i % N - 3.5, 0, Math.floor(i / N) - 3.5 + zb);

// ------------------------------------------------------------------ tabuleiros, boias, ilhas
const tmp = new THREE.Object3D(), corT = new THREE.Color();
function tabuleiro(zb, cor) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.93, .93).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .2, depthWrite: false }), 64); for (let i = 0; i < 64; i++) { tmp.position.copy(pos(i, zb)).setY(.03); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); } cena.add(m);
  const b = new THREE.InstancedMesh(bola(.17, 12, 10), mat('#ffffff'), 68); let k = 0; for (let q = 0; q < 4; q++) for (let j = 0; j < 17; j++) { const u = -4.25 + j * .5; tmp.position.set(q < 2 ? u : (q === 2 ? -4.25 : 4.25), .06, zb + (q < 2 ? (q ? 4.25 : -4.25) : u)); tmp.updateMatrix(); b.setMatrixAt(k, tmp.matrix); b.setColorAt(k++, corT.set(j % 2 ? '#ffffff' : cor)); } b.castShadow = true; cena.add(b); return b;
}
const BOIAS = { [ZI]: tabuleiro(ZI, '#8d4bff'), [ZM]: tabuleiro(ZM, '#ff4d3d') }; const pintaBoias = (zb, cor) => { const b = BOIAS[zb]; for (let k = 0; k < 68; k++) b.setColorAt(k, corT.set(k % 17 % 2 ? '#ffffff' : cor)); b.instanceColor.needsUpdate = true; };
function ilha(x, z, e, palmas = 2) {
  const g = new THREE.Group(); g.position.set(x, -.35, z); g.scale.setScalar(e); const a = malha(bola(2, 20, 12), M.areia, 0, 0, 0, g); a.scale.set(1.2, .38, 1); const gr = malha(bola(1.35, 18, 12), M.verde, 0, .42, 0, g); gr.scale.set(1.15, .42, .95);
  for (let i = 0; i < palmas; i++) { const p = new THREE.Group(); p.position.set(-.4 + i * .95, .8, (i % 2) * .5 - .2); p.rotation.z = i % 2 ? -.25 : .22; for (let k = 0; k < 5; k++) malha(cil(.11 - k * .008, .14 - k * .008, .36, 8), M.tronco, Math.sin(k * .3) * .08, k * .32, 0, p); for (let k = 0; k < 7; k++) { const f = malha(new THREE.ConeGeometry(.24, 1.25, 4), M.verde, 0, 0, 0); f.scale.z = .25; f.geometry.translate(0, .62, 0); const h = new THREE.Group(); h.position.y = 1.6; h.rotation.y = k * .9; f.rotation.z = -1.85; h.add(f); p.add(h); } malha(bola(.13, 10, 8), M.tronco, .14, 1.5, .1, p); malha(bola(.13, 10, 8), M.tronco, -.12, 1.5, -.08, p); g.add(p); }
  const r = malha(new THREE.DodecahedronGeometry(.45), M.pedra, 1.7, .3, 1, g); r.rotation.set(.4, .8, 0); cena.add(g); return g;
}
ilha(-9, -15, 1.3, 3); ilha(9.5, -11.5, 1.1, 2); ilha(-9.5, 1, 1, 2); ilha(9.5, 3.5, 1.2, 3); ilha(-10, 16, 1.2, 2); ilha(16, -26, 2.2, 3); ilha(-20, -30, 2.6, 3);
const nuvensCeu = new THREE.Group(), mNuvem = mat('#ffffff', { roughness: 1 }); for (let i = 0; i < 9; i++) { const g = new THREE.Group(); [[0, 0, 1.6], [1.5, -.2, 1.15], [-1.5, -.25, 1.1], [.5, .7, 1.1]].forEach(([x, y, r]) => { const o = new THREE.Mesh(bola(r, 14, 10), mNuvem); o.position.set(x, y, 0); g.add(o); }); g.position.set(-55 + i * 14, 11 + (i * 7) % 9, -48 - (i * 13) % 22); g.scale.setScalar(1.2 + (i % 3) * .5); nuvensCeu.add(g); } cena.add(nuvensCeu);

// nuvens que escondem a frota do polvo
const BOLAS = [[-.24, .24, .07, .2], [.25, .22, .08, .19], [.02, .26, .1, .27], [.01, .4, -.08, .25]];
function criaLado(zb) {
  const L = { zb, esc: new Float32Array(64), alvo: new Float32Array(64), nuv: new THREE.InstancedMesh(bola(1, 12, 9), mNuvem, 256), dest: [], navs: [], aberto: true, id: null, f: null };
  L.nuv.castShadow = L.nuv.receiveShadow = true; L.nuv.frustumCulled = false; cena.add(L.nuv);
  L.aguas = Array.from({ length: 64 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 8, 22).rotateX(Math.PI / 2), M.branco); m.position.copy(pos(i, zb)).setY(.07); m.visible = false; cena.add(m); return m; });
  const mm = mat('#ffe04a', { emissive: '#ffb300', emissiveIntensity: .5 }); L.marcas = Array.from({ length: 12 }, () => { const g = new THREE.Group(), c = malha(new THREE.ConeGeometry(.2, .62, 14), mm, 0, 1.75, 0, g); c.rotation.x = Math.PI; malha(bola(.13), mm, 0, 1.27, 0, g); g.visible = false; g.userData.i = -1; cena.add(g); return g; }); return L;
}
function moveNeblina(L, t) { let tem = false; for (let i = 0; i < 64; i++) if (L.esc[i] > .02 || L.alvo[i] > .02) { tem = true; break; } L.nuv.visible = tem; if (!tem) return; for (let i = 0; i < 64; i++) { L.esc[i] += (L.alvo[i] - L.esc[i]) * .14; const p = pos(i, L.zb), vira = (i * 7 + (i >> 3) * 3) % 4 < 2 ? 1 : -1, gordo = 1.08 + ((i * 13) % 7) * .025, e = L.esc[i] < .02 ? 0 : L.esc[i], s = L.zb === ZI && mira.i === i && mira.visivel ? 1.12 : 1; for (let k = 0; k < 4; k++) { const b = BOLAS[k], o = Math.sin(t * 1.4 + i * 1.7 + k * 2) * .035; tmp.position.set(p.x + b[0] * e * vira, b[1] * e + o + (s - 1) * 2, p.z + b[2] * e); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(Math.max(b[3] * e * s * gordo, .0001)); tmp.updateMatrix(); L.nuv.setMatrixAt(i * 4 + k, tmp.matrix); } } L.nuv.instanceMatrix.needsUpdate = true; }

// ------------------------------------------------------------------ Capitão Polvo
const polvo = new THREE.Group(), P = { humor: 'calmo', ate: 0, corA: new THREE.Color('#ff5fa2'), corB: new THREE.Color('#ff2b2b') }; polvo.position.set(0, 0, -14.6); cena.add(polvo);
{
  const pele = P.pele = mat('#ff5fa2', { roughness: .35 }), cab = P.cab = new THREE.Group(); polvo.add(cab); const h = malha(bola(1.9, 32, 24), pele, 0, 2.1, 0, cab); h.scale.set(1.06, 1.1, .95); const b = malha(bola(1.7, 28, 18), pele, 0, .75, .15, cab); b.scale.set(1.12, .7, 1);
  P.olhos = [-1, 1].map((l) => { const g = new THREE.Group(); g.position.set(l * .72, 2, 1.55); malha(bola(.56, 22, 16), M.branco, 0, 0, 0, g); const p = malha(bola(.27, 16, 12), M.preto, 0, -.03, .39, g); malha(bola(.09, 8, 8), M.branco, .1, .1, .23, p); cab.add(g); return { g, p }; });
  P.sobr = [-1, 1].map((l) => { const s = malha(caixa(.95, .2, .24, .1), M.roxo2, l * .74, 2.75, 1.7, cab); return s; });
  P.boca = malha(new THREE.TorusGeometry(.42, .1, 10, 20, Math.PI), M.preto, 0, 1.15, 1.78, cab); P.boca.rotation.z = Math.PI; for (const l of [-1, 1]) { const c = malha(bola(.24, 12, 10), mat('#ff8fc0'), l * 1.25, 1.4, 1.45, cab); c.scale.z = .4; }
  const q = P.chapeu = new THREE.Group(); q.position.set(.15, 3.7, .1); q.rotation.set(-.1, 0, -.16); q.scale.setScalar(.8); { const e = malha(cil(.62, .62, .06, 28), M.roxo, 0, .68, 0, q); e.receiveShadow = false; malha(cil(.4, .4, .08, 28), M.amar, 0, .69, 0, q); } malha(cil(1.32, 1.18, .42, 28), M.preto, 0, 0, 0, q); malha(cil(1.45, 1.3, .5, 28), M.branco, 0, .42, 0, q); malha(cil(1.24, 1.24, .12, 28), M.amar, 0, .12, 0, q); const aba = malha(cil(1.05, 1.15, .1, 24), M.preto, 0, -.17, .62, q); aba.scale.z = .8; malha(new THREE.OctahedronGeometry(.26), M.amar, 0, .3, 1.32, q).scale.z = .4; cab.add(q);
}
const TENT = 6, GOMOS = 11, tent = new THREE.InstancedMesh(bola(1, 14, 10), P.pele, TENT * GOMOS); tent.castShadow = true; tent.frustumCulled = false; cena.add(tent);
function movePolvo(t) {
  if (P.ate && t > P.ate) { P.humor = 'calmo'; P.ate = 0; } const h = P.humor, bravo = h === 'bravo', ri = h === 'rindo', fim = h === 'afunda'; P.pele.color.lerp(bravo ? P.corB : P.corA, .12);
  P.baixa = (P.baixa || 0) + ((fim ? -5.5 : 0) - (P.baixa || 0)) * .02; P.cab.position.y = P.baixa + Math.sin(t * 1.6) * .14 + (ri ? Math.abs(Math.sin(t * 9)) * .4 : 0); P.cab.position.x = bravo ? Math.sin(t * 38) * .09 : 0; P.cab.rotation.z = Math.sin(t * 1.1) * .05 + (ri ? Math.sin(t * 9) * .08 : 0);
  const e = ri || h === 'triste' ? .3 : (t % 3.7 < .13 ? .08 : 1); P.olhos.forEach((o) => { o.g.scale.y += (e - o.g.scale.y) * .4; o.p.position.x += ((mira.visivel ? mira.x * .035 : Math.sin(t * .7) * .1) - o.p.position.x) * .1; }); P.sobr.forEach((s, k) => { const l = k ? 1 : -1; s.rotation.z += ((bravo ? l * .55 : h === 'triste' || fim ? -l * .45 : l * .18) - s.rotation.z) * .15; }); P.riso = (P.riso ?? 1) + ((bravo || h === 'triste' || fim ? -1 : 1) - (P.riso ?? 1)) * .25; const bs = ri ? 1.35 : 1; P.boca.scale.set(bs, bs * (Math.abs(P.riso) < .15 ? .15 : P.riso), 1); P.boca.position.y = 1.07 + P.riso * .15;
  for (let i = 0; i < TENT; i++) { const a = Math.PI * (.02 + .96 * i / (TENT - 1)), ergue = i === 0 || i === TENT - 1 ? 1 : i === 1 || i === TENT - 2 ? .5 : .1; for (let k = 0; k < GOMOS; k++) { const f = k / (GOMOS - 1), r = 1.3 + f * (3.1 - ergue * .5), on = Math.sin(t * (bravo ? 7 : 2.1) + i * 1.3 + k * .55); tmp.position.set(polvo.position.x + Math.cos(a) * r + on * .12 * f, P.baixa + .15 + Math.sin(f * Math.PI * .9) * .5 + f * f * 2.3 * ergue + on * .22 * f, polvo.position.z + Math.sin(a) * r * .55 + .3); tmp.scale.setScalar(.52 * (1 - f * .72)); tmp.rotation.set(0, 0, 0); tmp.updateMatrix(); tent.setMatrixAt(i * GOMOS + k, tmp.matrix); } } tent.instanceMatrix.needsUpdate = true;
}
const humor = (h, s = 1.6) => { P.humor = h; P.ate = s ? U.t.value + s : 0; };

// ------------------------------------------------------------------ partículas de desenho animado
const MAX = 520, part = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fff' }), MAX), ps = []; part.frustumCulled = false; for (let i = 0; i < MAX; i++) { ps.push({ v: 0 }); part.setColorAt(i, corT.set('#fff')); } cena.add(part); let prox = 0;
function solta(p, o) { const q = ps[prox]; q.i = prox; prox = (prox + 1) % MAX; Object.assign(q, { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, r: .2, cresce: 1.5, vida: 1, v: 1, atrito: .96, giro: Math.random() * 6 }, o); part.setColorAt(q.i, corT.set(o.cor)); part.instanceColor.needsUpdate = true; }
const ale = (a, b) => a + Math.random() * (b - a), de = (l) => l[Math.floor(Math.random() * l.length)];
function moveParticulas(dt) { ps.forEach((q, i) => { if (q.v > 0) { q.v -= dt / q.vida; q.vy -= q.g * dt; const a = Math.pow(q.atrito, dt * 60); q.vx *= a; q.vz *= a; if (!q.g) q.vy *= a; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const f = 1 - q.v, s = q.r * (f < .25 ? .4 + f * 2.4 * q.cresce : (1 - .0) * q.cresce * Math.min(1, q.v * 1.7)); tmp.position.set(q.x, q.y, q.z); tmp.rotation.set(q.giro, q.giro * 2, 0); tmp.scale.setScalar(Math.max(s, .0001)); } else tmp.scale.setScalar(.0001); tmp.updateMatrix(); part.setMatrixAt(i, tmp.matrix); }); part.instanceMatrix.needsUpdate = true; }
const aneis = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.78, 1, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; cena.add(m); return m; }); let pa = 0;
function anel(p, cor = '#fff', ate = 2, s = .7) { const m = aneis[pa++ % 8]; m.visible = true; m.material.color.set(cor); anima(s, (k) => { m.position.set(p.x, .12, p.z); m.scale.setScalar(.2 + k * ate); m.material.opacity = (1 - k) * .9; }).then(() => { m.visible = false; }); }
function explode(p, f = 1) {
  for (let i = 0; i < 22 * f; i++) { const a = ale(0, 6.28), v = ale(.6, 3.4) * f; solta(V(p.x, .5, p.z), { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: ale(1, 5.5), cor: de(['#fff3a0', '#ffd21f', '#ff8a1f', '#ff4d1f', '#ff4d1f']), r: ale(.22, .5) * f, vida: ale(.35, .75), atrito: .9 }); }
  for (let i = 0; i < 9 * f; i++) solta(V(p.x + ale(-.3, .3), ale(.5, 1), p.z + ale(-.3, .3)), { vx: ale(-.6, .6), vz: ale(-.6, .6), vy: ale(1.2, 2.6), cor: de(['#3b3350', '#5b5275', '#857b9e']), r: ale(.2, .4) * f, cresce: 1.25, vida: ale(.7, 1.3) });
  for (let i = 0; i < 10 * f; i++) { const a = ale(0, 6.28), v = ale(2, 5); solta(V(p.x, .6, p.z), { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: ale(4, 8), g: 16, cor: de(['#7a3ff2', '#ffffff', '#22395e', '#ffcf33']), r: ale(.07, .14), vida: 1.1, cresce: 1, atrito: 1 }); } anel(p, '#fff3a0', 2.4 * f, .45); treme(.32 * f);
}
function chua(p) { for (let i = 0; i < 26; i++) { const a = ale(0, 6.28), v = ale(.3, 2); solta(V(p.x, .1, p.z), { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: ale(3, 8.5), g: 17, cor: de(['#ffffff', '#d9fbff', '#9eeeff', '#ffffff']), r: ale(.1, .27), vida: ale(.6, 1), cresce: 1, atrito: 1 }); } anel(p, '#ffffff', 1.5, .8); anel(p, '#ffffff', .9, .6); }
function festa() { const v = Array.from({ length: 5 }, (_, k) => V(ale(-5, 5), 5, ZI + ale(-2, 4))); v.forEach((p, k) => depois(k * .35).then(() => { for (let i = 0; i < 46; i++) { const a = ale(0, 6.28), b = ale(-1, 1), s = ale(3, 6); solta(p, { vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: b * s + 2, g: 5, cor: de(['#ffe04a', '#ff4d3d', '#2577ff', '#4fd65a', '#ff5fa2', '#fff']), r: ale(.1, .22), vida: ale(1, 2), cresce: 1, atrito: .97 }); } som.bum(.5); })); }

// ------------------------------------------------------------------ mira, míssil, bomba, golfinho, marcas
const mira = { i: -1, x: 0, visivel: false, g: new THREE.Group() }; { const m = new THREE.MeshBasicMaterial({ color: '#ff2f1f', depthTest: false, transparent: true }); mira.partes = []; for (let k = 0; k < 3; k++) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.RingGeometry(.36, .47, 32).rotateX(-Math.PI / 2), m); g.add(a); for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.09, .28).rotateX(-Math.PI / 2), m); b.position.set(Math.sin(j * Math.PI / 2) * .52, 0, Math.cos(j * Math.PI / 2) * .52); b.rotation.y = j * Math.PI / 2; g.add(b); } g.traverse((o) => { o.renderOrder = 9; }); mira.g.add(g); mira.partes.push(g); } cena.add(mira.g); mira.g.visible = false; }
function miraEm(i) { mira.i = i; mira.visivel = i >= 0; mira.g.visible = mira.visivel; if (i < 0) return; const l = G.modo === 'rajada' ? linha(i) : [i]; mira.partes.forEach((g, k) => { g.visible = k < l.length; if (g.visible) g.position.copy(pos(l[k], ZI)).setY(.95); }); mira.x = pos(i, ZI).x; }
function missil() { const g = new THREE.Group(), c = malha(cil(.17, .17, .7), M.branco, 0, 0, 0, g); malha(new THREE.ConeGeometry(.17, .34, 18), M.verm, 0, .52, 0, g); malha(cil(.175, .175, .1), M.verm, 0, -.1, 0, g); for (let k = 0; k < 4; k++) { const a = malha(caixa(.05, .26, .24, .02), M.verm, Math.cos(k * 1.57) * .2, -.28, Math.sin(k * 1.57) * .2, g); a.rotation.y = -k * 1.57 + 1.57; } c.castShadow = true; return g; }
function tinta() { const g = new THREE.Group(); malha(bola(.36, 20, 14), M.preto, 0, 0, 0, g); malha(cil(.1, .12, .14), M.aco, 0, .38, 0, g); malha(bola(.09), M.amar, .04, .5, 0, g); for (const l of [-1, 1]) malha(bola(.09), M.branco, l * .13, .08, .31, g); return g; }
async function voa(obj, a, b, alt, dur, rastro) { cena.add(obj); const p = V(0, 0, 0), q = V(0, 0, 0); let ac = 0; await anima(dur, (k, dt) => { const f = (u) => V(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + Math.sin(u * Math.PI) * alt, a.z + (b.z - a.z) * u); p.copy(f(k)); q.copy(f(Math.min(1, k + .02))).sub(p); obj.position.copy(p); if (rastro) { if (q.lengthSq() > 1e-8) obj.quaternion.setFromUnitVectors(V(0, 1, 0), q.normalize()); ac += dt; while (ac > .018) { ac -= .018; solta(p.clone().addScaledVector(q, -.5), { vx: ale(-.2, .2), vy: ale(-.2, .2), vz: ale(-.2, .2), cor: de(['#ffffff', '#ffffff', '#ffd21f', '#ff8a1f']), r: ale(.1, .19), vida: ale(.35, .7) }); } } else obj.rotation.set(k * 7, 0, k * 5); }); cena.remove(obj); }
function fazGolfinho() { const g = new THREE.Group(), pele = mat('#2f9be8', { roughness: .3 }), c = malha(bola(.55, 24, 18), pele, 0, 0, 0, g); c.scale.set(2, .95, .85); const bar = malha(bola(.46, 20, 14), M.branco, .1, -.15, 0, g); bar.scale.set(2, .82, .8); const bic = malha(new THREE.CapsuleGeometry(.13, .35, 6, 12), pele, 1.2, -.06, 0, g); bic.rotation.z = Math.PI / 2; const d = malha(new THREE.ConeGeometry(.26, .6, 10), pele, -.1, .62, 0, g); d.scale.z = .3; d.rotation.z = .5; for (const l of [-1, 1]) { malha(bola(.085), M.preto, .85, .12, l * .36, g); const r = malha(caixa(.65, .1, .34, .05), pele, -1.25, .02, l * .25, g); r.rotation.y = l * .7; const f = malha(caixa(.3, .08, .6, .04), pele, .3, -.25, l * .5, g); f.rotation.x = l * .5; } g.scale.setScalar(1.15); return g; }
const LI = criaLado(ZI), LM = criaLado(ZM);

// ------------------------------------------------------------------ sons feitos na hora
const som = { ctx: null, on: guarda('som') !== '0', abre() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.saida = this.ctx.createDynamicsCompressor(); this.saida.connect(this.ctx.destination); } catch { this.on = false; } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); },
  tom(f0, f1, d, tipo = 'sine', v = .25, q = 0) { if (!this.on || !this.ctx) return; const t = this.ctx.currentTime + q, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(this.saida); o.start(t); o.stop(t + d); },
  chiado(f0, f1, d, v = .4, tipo = 'lowpass', q = 0) { if (!this.on || !this.ctx) return; const t = this.ctx.currentTime + q, n = Math.ceil(this.ctx.sampleRate * d), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = b; f.type = tipo; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(this.saida); s.start(t); },
  lanca() { this.chiado(600, 3500, .7, .22, 'bandpass'); this.tom(180, 620, .6, 'sawtooth', .05); }, bum(v = 1) { this.chiado(1800, 60, .7, .8 * v); this.tom(130, 32, .55, 'sine', .7 * v); }, agua() { this.chiado(3200, 400, .5, .35, 'bandpass'); this.tom(520, 130, .22, 'sine', .18); this.tom(300, 700, .12, 'sine', .1, .16); }, ri() { [0, .13, .26, .39].forEach((q, k) => this.tom(310 - k * 25, 210 - k * 20, .11, 'square', .07, q)); }, clique() { this.tom(620, 900, .07, 'triangle', .16); }, golf() { [0, .12, .24, .4].forEach((q, k) => this.tom(1500 + k * 260, 2500 + k * 200, .1, 'sine', .12, q)); }, vence() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, k) => { this.tom(f, f, .28, 'triangle', .22, k * .13); this.tom(f / 2, f / 2, .28, 'square', .05, k * .13); }); }, perde() { [392, 349, 311, 262].forEach((f, k) => this.tom(f, f * .97, .4, 'triangle', .2, k * .28)); }, afunda() { [784, 988, 1175].forEach((f, k) => this.tom(f, f, .2, 'square', .08, .15 + k * .1)); } };
const vibra = (p) => { try { navigator.vibrate && som.on && navigator.vibrate(p); } catch {} };

// ------------------------------------------------------------------ tempo e câmera
const anims = new Set(); let geracao = 0;
const anima = (d, f) => new Promise((ok) => { anims.add({ t: 0, d, f, ok, g: geracao }); }), depois = (d) => anima(d, () => {});
const suave = (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
let tremor = 0; const treme = (v) => { if (!calmo) tremor = Math.max(tremor, v); };
const C = { p: V(0, 4, 20), a: V(0, 2, 0), tp: V(0, 4, 20), ta: V(0, 2, 0), modo: 'menu' };
function vista(m) {
  C.modo = m; const asp = innerWidth / innerHeight, meio = Math.tan(cam.fov * Math.PI / 360); if (m === 'menu') return; const z = m === 'inimigo' ? ZI : ZM, em = asp > 1 ? .95 : 1.0, d = Math.max(5 / (meio * asp) + 1.5, asp > 1 ? 18.5 : asp > .6 ? 20.5 : 17); C.ta.set(0, .2, z + (asp > 1 ? (m === 'inimigo' ? -2.1 : -1) : m === 'inimigo' ? (asp > .6 ? -3 : -1.9) : -1.1)); C.tp.set(0, Math.sin(em) * d, C.ta.z + Math.cos(em) * d);
}
function moveCamera(dt, t) {
  if (C.modo === 'menu') { const r = innerWidth < innerHeight ? 1 : .8, a = calmo ? .25 : Math.sin(t * .16) * .5; C.tp.set(Math.sin(a) * 15 * r, 4.4, -3 + Math.cos(a) * 15 * r); C.ta.set(0, innerWidth < innerHeight ? .1 : 1.2, -10); }
  const k = 1 - Math.exp(-dt * (calmo ? 30 : 4.2)); C.p.lerp(C.tp, k); C.a.lerp(C.ta, k); cam.position.copy(C.p); if (tremor > .003) { cam.position.x += ale(-1, 1) * tremor; cam.position.y += ale(-1, 1) * tremor; tremor *= Math.exp(-dt * 7); } cam.lookAt(C.a);
}
function tamanho() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); vista(C.modo); } addEventListener('resize', tamanho);

// ------------------------------------------------------------------ regras
const viz = (i) => { const x = i % N, y = Math.floor(i / N), r = []; if (x) r.push(i - 1); if (x < N - 1) r.push(i + 1); if (y) r.push(i - N); if (y < N - 1) r.push(i + N); return r; };
const LUGARES = {}; for (const n of [2, 3, 4]) { LUGARES[n] = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (x + n <= N) LUGARES[n].push(Array.from({ length: n }, (_, k) => y * N + x + k)); if (y + n <= N) LUGARES[n].push(Array.from({ length: n }, (_, k) => (y + k) * N + x)); } }
function sorteia() { for (;;) { const f = [], u = new Set(); for (const n of TAM) { const l = LUGARES[n].filter((c) => !c.some((i) => u.has(i))); if (!l.length) break; const c = de(l); c.forEach((i) => { u.add(i); viz(i).forEach((k) => u.add(k)); }); f.push(c); } if (f.length === TAM.length) return f; } }
const linha = (i) => { const y = Math.floor(i / N), x = Math.min(N - 2, Math.max(1, i % N)); return [y * N + x - 1, y * N + x, y * N + x + 1]; };
function maquinaEscolhe(nivel, minha, tiros) {
  const livre = (i) => !tiros.has(i), livres = [...Array(64).keys()].filter(livre), morto = (c) => c.every((k) => tiros.has(k)), vivos = minha.filter((c) => !morto(c)), feridas = vivos.flatMap((c) => c.filter((k) => tiros.has(k))), minhas = new Set(minha.flat());
  if (nivel === 0) { const v = feridas.flatMap(viz).filter(livre); return v.length && Math.random() < .4 ? de(v) : de(livres); }
  const perto = new Set(minha.filter(morto).flatMap((c) => c.flatMap(viz))), util = livres.filter((i) => !perto.has(i));
  if (nivel === 1) { const v = feridas.flatMap(viz).filter((i) => livre(i) && !perto.has(i)); return de(v.length ? v : util.length ? util : livres); }
  const peso = new Float32Array(64); for (const c of vivos) for (const l of LUGARES[c.length]) { if (l.some((i) => (tiros.has(i) && !feridas.includes(i)) || perto.has(i))) continue; const h = l.filter((i) => feridas.includes(i)).length; if (feridas.length && !h) continue; for (const i of l) if (livre(i)) peso[i] += h ? h * h * 12 : 1; }
  const m = Math.max(...livres.map((i) => peso[i])); return m > 0 ? de(livres.filter((i) => peso[i] >= m * .97)) : de(util.length ? util : livres);
}

const G = { nivel: +(guarda('nivel') || 0), ceu: guarda('ceu') || 'dia', fase: 'menu', modo: '', multi: false, eu: null, ele: null, golf: 1, raj: 1 };
let enfeites = [], S = null;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fala = (t) => { if ($('#fala b').textContent !== t) $('#fala b').textContent = t; };
function grito(t, cor) { const g = $('#grito'); g.textContent = t; g.style.color = cor; g.classList.remove('vai'); void g.offsetWidth; g.classList.add('vai'); }
const telas = ['menu', 'solo', 'amigos', 'criar', 'entrar', 'sala', 'ajuda', 'jogo', 'fim'], abre = (id) => { telas.forEach((t) => { $('#' + t).hidden = t !== id; }); };
const silhueta = (n, foi, cor) => `<svg class="${foi ? 'foi' : ''}" viewBox="0 0 ${n * 12 + 2} 20"><path d="M1 11h${n * 12}l-5 8H6z" fill="${cor}"/><path d="M${n * 4} 11V6h${n * 3}v5z" fill="${cor}"/><path d="M${n * 5} 6V1h4v5z" fill="${cor}"/></svg>`;
// frota: { id, nome, pal, nav (só a que posso ver), tiros: Map casa -> 'a' água | 'f' fogo, afund: [{k,c}], marcas: Set }
const novaFrota = (id, nome, pal, nav) => ({ id, nome, pal, nav, tiros: new Map(), afund: [], marcas: new Set(), viva: true, golf: 1, raj: 1 });
function painel(L) {
  const lado = L || (G.fase === 'dele' || G.fase === 'perde' || (G.multi && C.modo === 'meu') ? LM : LI), f = lado.f, arr = G.fase === 'arruma';
  $('#frota').innerHTML = !f ? '' : (G.multi ? `<b style="color:${f.pal.cor}">${esc(f.id === S?.est?.eu?.f ? 'Meu mar' : f.nome)}</b>` : '') + '<span>' + TAM.map((n, k) => silhueta(n, f.afund.some((a) => a.k === k), f.pal.cor)).join('') + '</span>';
  $('#frota').style.visibility = f ? '' : 'hidden'; if (f) $('#frota').setAttribute('aria-label', `${f.nome}: ${4 - f.afund.length} navios inteiros`);
  $('#poderes').hidden = arr || (G.multi && !G.eu); $('#arruma').hidden = !arr; const pode = G.fase === 'minha', p = G.multi ? G.eu : G;
  if (p) for (const [id, n] of [['golfinho', p.golf], ['rajada', p.raj]]) { const b = $('#' + id); b.disabled = !pode || !n; b.setAttribute('aria-pressed', G.modo === id); b.querySelector('i').textContent = n; }
  const al = $('#alvos'), l = G.multi && pode ? Object.values(S.F).filter((q) => q.viva && q.id !== G.eu.id) : []; al.hidden = l.length < 2; if (l.length > 1) { al.innerHTML = l.map((q) => `<button data-a="${esc(q.id)}" aria-pressed="${q.id === LI.id}" style="--c:${q.pal.cor}">${esc(q.nome)}</button>`).join(''); al.querySelectorAll('button').forEach((b) => { b.onclick = () => { som.clique(); S.alvo = b.dataset.a; G.modo = ''; miraEm(-1); mostra(LI, S.F[S.alvo], false); painel(); }; }); }
}

// ------------------------------------------------------------------ mostrar uma frota num dos lados
function zera(L) { [...L.navs.filter(Boolean), ...L.dest.map((d) => d.o)].forEach((o) => cena.remove(o)); L.navs = []; L.dest = []; L.aguas.forEach((m) => { m.visible = false; }); L.marcas.forEach((m) => { m.visible = false; m.userData.i = -1; }); L.id = null; L.f = null; }
function limpa() { geracao++; anims.clear(); zera(LI); zera(LM); LI.alvo.fill(0); LM.alvo.fill(0); enfeites.forEach((o) => cena.remove(o)); enfeites = []; aneis.forEach((a) => { a.visible = false; }); }
const deita = (n) => { const o = n.userData.corpo; n.userData.morto = true; o.rotation.z = .32; o.rotation.x = .22; o.position.y = -.16; };
function poeNavio(L, k, c) { const n = navio(c.length, k, L.f.pal); poe(n, c, L.zb); cena.add(n); L.navs[k] = n; return n; }
function marca(L, i) { const m = L.marcas.find((q) => q.userData.i < 0); if (m) { m.userData.i = i; m.position.copy(pos(i, L.zb)); m.visible = true; } }
function mostra(L, f, aberto) {
  zera(L); L.f = f; L.id = f.id; pintaBoias(L.zb, f.pal.cor); L.aberto = aberto; const caidos = new Set(f.afund.flatMap((a) => a.c)); for (let i = 0; i < 64; i++) L.alvo[i] = aberto || f.tiros.has(i) ? 0 : 1; if (aberto) L.esc.fill(0);
  if (aberto && f.nav) f.nav.forEach((c, k) => { const n = poeNavio(L, k, c); if (f.afund.some((a) => a.k === k)) deita(n); }); else f.afund.forEach((a) => deita(poeNavio(L, a.k, a.c)));
  f.tiros.forEach((r, i) => { if (r === 'a') L.aguas[i].visible = aberto; else if (aberto || !caidos.has(i)) destroco(L, i); }); f.marcas.forEach((i) => marca(L, i));
}
function destroco(L, i) { const g = new THREE.Group(); if (!L.aberto) { const c = malha(caixa(.86, .3, .66, .12), L.f.pal.c3, 0, .12, 0, g); c.rotation.set(ale(-.12, .12), ale(-.2, .2), ale(-.14, .14)); malha(caixa(.4, .24, .3, .08), L.f.pal.c2, .05, .34, 0, g).rotation.z = ale(-.4, .4); } g.position.copy(pos(i, L.zb)); cena.add(g); L.dest.push({ o: g, i, p: pos(i, L.zb), meu: L.aberto, ac: 0 }); }
function chega(L, i, r) {
  const f = L.f, p = pos(i, L.zb); f.tiros.set(i, r); f.marcas.delete(i); const m = L.marcas.find((q) => q.userData.i === i); if (m) { m.visible = false; m.userData.i = -1; }
  if (!L.aberto) { L.alvo[i] = 0; for (let k = 0; k < 6; k++) solta(V(p.x + ale(-.3, .3), .5, p.z + ale(-.3, .3)), { vx: ale(-1.6, 1.6), vz: ale(-1.6, 1.6), vy: ale(.4, 1.5), cor: CEUS[G.ceu].nuvem, r: ale(.18, .3), vida: .6 }); }
  if (r === 'a') { chua(p); som.agua(); vibra(20); if (L.aberto) L.aguas[i].visible = true; return; } explode(p); som.bum(); vibra(90); destroco(L, i);
}
function caiNavio(L, a) {
  L.f.afund.push(a); if (!L.aberto) for (let q = L.dest.length - 1; q >= 0; q--) if (a.c.includes(L.dest[q].i)) { cena.remove(L.dest[q].o); L.dest.splice(q, 1); } const n = L.navs[a.k] || poeNavio(L, a.k, a.c), o = n.userData.corpo; n.userData.morto = true; som.afunda();
  a.c.forEach((i, k) => depois(k * .13).then(() => explode(pos(i, L.zb), 1.15))); anima(2.2, (k) => { const s = suave(k); o.rotation.z = s * .32; o.rotation.x = s * .22; o.position.y = Math.sin(Math.min(1, k * 4) * Math.PI) * .7 - s * .16; });
}
async function disparo(L, lista, af, origem, bomba) {
  const vivo = vivoDaVez(); await Promise.all(lista.map(async ([i, r], q) => { await depois(q * .16); if (!vivo()) return; const a = origem(); som.lanca(); if (!bomba) for (let j = 0; j < 8; j++) solta(a, { vx: ale(-1, 1), vy: ale(.5, 2), vz: ale(-1, 1), cor: de(['#fff', '#ffd21f', '#ddd']), r: ale(.15, .3), vida: .6 }); await voa(bomba ? tinta() : missil(), a, pos(i, L.zb).setY(.3), bomba ? 7 : 5.5, bomba ? 1.15 : 1, !bomba); if (vivo()) chega(L, i, r); })); if (vivo()) af.forEach((a) => caiNavio(L, a));
}
async function golfinho(L, i, ach) {
  const vivo = vivoDaVez(), c = pos(i, L.zb), g = fazGolfinho(); cena.add(g); som.golf(); chua(V(c.x - 3.4, 0, c.z)); let meio = false;
  await anima(1.35, (k) => { const a = k * Math.PI; g.position.set(c.x - 3.4 + k * 6.8, Math.sin(a) * 3.4 - .5, c.z); g.rotation.z = Math.cos(a); g.rotation.x = Math.sin(k * 6.28) * .25; if (k > .45 && !meio) { meio = true; anel(c, '#ffe04a', 2.3, .8); (ach || []).forEach((q) => { if (!L.f.marcas.has(q)) { L.f.marcas.add(q); marca(L, q); } }); if (ach && ach.length) som.afunda(); } }); cena.remove(g); if (!vivo()) return; chua(V(c.x + 3.4, 0, c.z)); som.agua(); await depois(.35);
}
const vivoDaVez = () => { const g = geracao; return () => g === geracao; };
const doMeuNavio = () => { const l = LM.aberto ? LM.navs.filter((n) => n && !n.userData.morto) : []; return l.length ? de(l).position.clone().setY(1) : V(ale(-3, 3), .8, ZM + ale(-2, 2)); };

// ------------------------------------------------------------------ vozes gravadas (entram quando a pasta voz/ tiver os arquivos)
const vozes = new Set(); fetch('voz/lista.json').then((r) => r.ok ? r.json() : []).then((l) => l.forEach((a) => vozes.add(a))).catch(() => {}); const tocador = new Audio();
function voz(...ids) { if (!som.on || (S && S.est && S.est.config.tv === 'sim' && !S.tv)) return; const l = ids.filter((i) => vozes.has(i + '.mp3')); if (!l.length) return; try { tocador.src = 'voz/' + de(l) + '.mp3'; tocador.play().catch(() => {}); } catch {} }

// ------------------------------------------------------------------ arrumar a frota
const A = { nav: null, k: -1, cand: null, luz: null, feito: null, base: null, mexeu: false };
{ const g = new THREE.PlaneGeometry(.9, .9).rotateX(-Math.PI / 2); A.luz = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: .7, depthWrite: false })); m.visible = false; cena.add(m); return m; }); }
function cabe(nav) { const d = new Map(); for (let k = 0; k < nav.length; k++) for (const i of nav[k]) { if (d.has(i)) return false; d.set(i, k); } for (const [i, k] of d) for (const v of viz(i)) if (d.has(v) && d.get(v) !== k) return false; return true; }
function arruma(nav, texto, feito) { G.fase = 'arruma'; G.modo = ''; A.nav = nav.map((c) => c.slice()); A.feito = feito; A.k = -1; miraEm(-1); const f = novaFrota('eu', 'Meu mar', G.palMeu || PAL.meu, A.nav); mostra(LM, f, true); vista('meu'); fala(texto); painel(LM); $('#pronto').disabled = false; $('#misturar').disabled = false; }
function luzes(c, ok) { A.luz.forEach((m, q) => { m.visible = !!c && q < c.length; if (m.visible) { m.position.copy(pos(c[q], ZM)).setY(.05); m.material.color.set(ok ? '#7dff6a' : '#ff3b2f'); } }); }
function casaM(ev) { raio.setFromCamera(new THREE.Vector2(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2), cam); if (!raio.ray.intersectPlane(plano, ponto)) return null; return [Math.floor(ponto.x + 4), Math.floor(ponto.z - ZM + 4)]; }
function pega(ev) { const p = casaM(ev); if (!p) return; let melhor = 1.6; A.k = -1; A.nav.forEach((c, k) => c.forEach((i) => { const d = Math.hypot(i % N - p[0], Math.floor(i / N) - p[1]); if (d < melhor) { melhor = d; A.k = k; } })); if (A.k < 0) return; A.base = p; A.mexeu = false; A.cand = A.nav[A.k]; LM.navs[A.k].userData.mao = true; LM.navs[A.k].userData.corpo.position.y = .55; luzes(A.cand, true); som.clique(); }
function leva(ev) { if (A.k < 0) return; const p = casaM(ev); if (!p) return; const c = A.nav[A.k], xs = c.map((i) => i % N), ys = c.map((i) => Math.floor(i / N)), dx = Math.max(-Math.min(...xs), Math.min(N - 1 - Math.max(...xs), p[0] - A.base[0])), dy = Math.max(-Math.min(...ys), Math.min(N - 1 - Math.max(...ys), p[1] - A.base[1])); if (dx || dy || p[0] !== A.base[0] || p[1] !== A.base[1]) A.mexeu = true; A.cand = c.map((i) => i + dx + dy * N); poe(LM.navs[A.k], A.cand, ZM); luzes(A.cand, cabe(A.nav.map((q, k) => k === A.k ? A.cand : q))); }
function gira(k, centro) { const c = A.nav[k], v = c[1] - c[0] === N, meio = (l) => { const a = l[0], b = l[l.length - 1]; return [(a % N + b % N) / 2, (Math.floor(a / N) + Math.floor(b / N)) / 2]; }, m = meio(c), ops = LUGARES[c.length].filter((l) => (l[1] - l[0] === N) !== v && cabe(A.nav.map((q, j) => j === k ? l : q))).map((l) => { const n = meio(l); return [Math.hypot(n[0] - m[0], n[1] - m[1]), l]; }).sort((a, b) => a[0] - b[0]); return ops.length ? ops[0][1] : null; }
function larga() { if (A.k < 0) return; const k = A.k, n = LM.navs[k]; A.k = -1; luzes(null); n.userData.mao = false; let c = A.nav[k]; if (!A.mexeu) { c = gira(k) || c; if (c === A.nav[k]) fala('Sem espaço para girar. Mude de lugar primeiro.'); } else { const v = c[1] - c[0], o = A.cand[0], perto = LUGARES[c.length].filter((l) => l[1] - l[0] === v && cabe(A.nav.map((q, j) => j === k ? l : q))).map((l) => [Math.hypot(l[0] % N - o % N, Math.floor(l[0] / N) - Math.floor(o / N)), l]).sort((x, y) => x[0] - y[0])[0]; if (perto && perto[0] < 2.3) c = perto[1]; else fala('Aí não cabe: os navios não podem encostar.'); } A.nav[k] = c; LM.f.nav = A.nav; poe(n, c, ZM); chua(n.position.clone()); som.agua(); }
$('#misturar').onclick = () => { if (G.fase !== 'arruma') return; som.clique(); A.nav = sorteia(); const f = LM.f; f.nav = A.nav; mostra(LM, f, true); A.nav.forEach((c) => chua(pos(c[0], ZM))); };
$('#pronto').onclick = () => { if (G.fase !== 'arruma') return; som.clique(); $('#pronto').disabled = $('#misturar').disabled = true; A.feito(A.nav); };

// ------------------------------------------------------------------ sozinho contra o Capitão Polvo
function comeca() { som.abre(); som.clique(); S = null; G.multi = false; G.palMeu = PAL.meu; limpa(); P.baixa = 0; humor('calmo', 0); abre('jogo'); $('#tempo').hidden = true; Object.assign(G, { golf: 1, raj: 1, modo: '' }); arruma(sorteia(), 'Arraste os navios. Toque em um para girar.', (nav) => { G.eu = novaFrota('eu', 'Meu mar', PAL.meu, nav.map((c) => c.slice())); G.ele = novaFrota('ele', 'Capitão Polvo', PAL.polvo, sorteia()); mostra(LM, G.eu, true); mostra(LI, G.ele, false); minhaVez('Sua vez! Toque numa nuvem para atirar.'); voz('n-vez'); tela.focus({ preventScroll: true }); }); }
function minhaVez(t) { G.fase = 'minha'; G.modo = ''; vista('inimigo'); fala(t); painel(); }
function noMenu() { limpa(); S = null; G.multi = false; G.fase = 'menu'; humor('calmo', 0); P.baixa = 0; miraEm(-1); luzes(null); abre('menu'); vista('menu'); enfeites = [[-2.7, -8.6, .35], [2.7, -8.2, -.45], [0, -5.9, .15]].map(([x, z, r], k) => { const n = navio([4, 3, 3][k], k, PAL.meu); n.position.set(x, 0, z); n.rotation.y = r + (k === 1 ? Math.PI : 0); cena.add(n); return n; }); const v = salva(); $('#voltar').hidden = !v; if (v) $('#voltar').textContent = 'Voltar para a sala ' + v.codigo; }
const resolve = (f, alvos) => { const r = alvos.map((i) => [i, f.nav.some((c) => c.includes(i)) ? 'f' : 'a']), ja = new Set([...f.tiros.keys(), ...alvos]); return { r, af: f.nav.map((c, k) => ({ k, c })).filter((a) => a.c.every((i) => ja.has(i)) && !f.afund.some((b) => b.k === a.k)) }; };
async function atira(i) {
  if (G.fase !== 'minha') return; if (G.multi) return manda(i); const vivo = vivoDaVez(), f = G.ele;
  if (G.modo === 'golfinho') { G.golf--; G.fase = 'espera'; G.modo = ''; miraEm(-1); painel(); fala('O golfinho foi procurar…'); const x = i % N, y = Math.floor(i / N), ach = f.nav.flat().filter((k) => Math.abs(k % N - x) <= 1 && Math.abs(Math.floor(k / N) - y) <= 1 && !f.tiros.has(k)); await golfinho(LI, i, ach); if (vivo()) minhaVez(ach.length ? 'Tem navio nas nuvens marcadas!' : 'Nada por aqui. Atire em outro lugar!'); return; }
  const alvos = (G.modo === 'rajada' ? linha(i) : [i]).filter((k) => !f.tiros.has(k)); if (!alvos.length) { fala('Aí você já atirou. Escolha uma nuvem.'); return; }
  if (G.modo === 'rajada') G.raj--; G.fase = 'espera'; G.modo = ''; miraEm(-1); painel(); fala('Fogo!'); const { r, af } = resolve(f, alvos); await disparo(LI, r, af, doMeuNavio); if (!vivo()) return; const fogo = r.some((q) => q[1] === 'f'), fim = f.afund.length === 4;
  if (af.length) { af.forEach(() => { if (Math.random() < .5) G.golf++; else G.raj++; }); humor('bravo', 2.4); } else if (fogo) humor('bravo', 1.5); else humor('rindo', 1.3); reage(af.length ? 'afundou' : fogo ? 'fogo' : 'agua'); painel();
  await depois(af.length ? 1.7 : fogo ? .75 : .95); if (!vivo()) return; if (fim) return termina(true); if (fogo) return minhaVez(af.length ? 'Afundou! Você ganhou mais um poder. Atire de novo!' : 'Acertou! Atire de novo.'); vezDele();
}
function reage(r) { if (r === 'afundou') { grito('Afundou!', '#ffe04a'); voz('n-afundou-1', 'n-afundou-2'); } else if (r === 'fogo') { grito(de(['Bum!', 'Na mosca!', 'Kabum!']), '#ff8a1f'); voz('n-fogo-1', 'n-fogo-2', 'n-fogo-3'); } else { grito(de(['Água!', 'Tchibum!', 'Splash!']), '#7ff0ff'); som.ri(); voz('n-agua-1', 'n-agua-2', 'n-agua-3'); } }
async function vezDele() {
  const vivo = vivoDaVez(), f = G.eu; G.fase = 'dele'; vista('meu'); painel(); fala('Cuidado! O Capitão Polvo vai atirar…'); await depois(1.15);
  for (;;) {
    if (!vivo()) return; const k = maquinaEscolhe(G.nivel, f.nav, new Set(f.tiros.keys())), { r, af } = resolve(f, [k]); await disparo(LM, r, af, () => V(ale(-2, 2), 4, -13), true); if (!vivo()) return; painel(); const fogo = r[0][1] === 'f';
    if (!fogo) { grito(de(['Errou!', 'Ufa!']), '#7ff0ff'); voz('n-errou-1', 'n-errou-2'); fala('Ele errou!'); await depois(1); if (vivo()) minhaVez('Sua vez! Toque numa nuvem.'); return; }
    humor('rindo', 1.4); som.ri(); grito(af.length ? 'Perdemos um!' : 'Ai!', '#ff5a4a'); voz(af.length ? 'n-perdemos' : 'n-ai'); fala(af.length ? 'Um navio seu afundou!' : 'Ele acertou o seu navio!'); await depois(af.length ? 1.9 : 1.1); if (!vivo()) return; if (f.afund.length === 4) return termina(false); if (G.nivel === 0) { minhaVez('Sua vez! Dê o troco.'); return; }
  }
}
const ESTRELA = (c) => `<svg width="76" height="74" viewBox="0 0 76 74"><path d="M38 5l10 21 23 3-17 16 4 23-20-11-20 11 4-23L5 29l23-3z" fill="${c ? '#ffe04a' : '#7f95b5'}" stroke="#0b2a55" stroke-width="5" stroke-linejoin="round"/></svg>`;
function placa(titulo, texto, estrelas, botoes) { abre('fim'); $('#fim h2').textContent = titulo; $('#estrelas').innerHTML = estrelas < 0 ? '' : [1, 2, 3].map((k) => ESTRELA(k <= estrelas)).join(''); $('#estrelas').setAttribute('aria-label', Math.max(0, estrelas) + ' de 3 estrelas'); $('#fim p').textContent = texto; $('#denovo').hidden = !botoes; $('#trocar').textContent = S ? 'Sair da sala' : 'Voltar ao começo'; }
async function festeja(v) { miraEm(-1); if (v) { humor('afunda', 0); som.vence(); voz('n-vitoria'); festa(); LI.alvo.fill(0); } else { humor('rindo', 0); som.perde(); voz('n-derrota'); } vista('inimigo'); await depois(2.2); }
async function termina(v) { const vivo = vivoDaVez(); G.fase = v ? 'vence' : 'perde'; await festeja(v); if (!vivo()) return; const n = G.ele.tiros.size; placa(v ? 'Vitória!' : 'Quase!', v ? `Você afundou a frota do Capitão Polvo com ${n} tiros!` : 'O Capitão Polvo venceu desta vez. Bora tentar de novo?', v ? (n <= 24 ? 3 : n <= 36 ? 2 : 1) : 0, true); $('#denovo').focus({ preventScroll: true }); }

// ------------------------------------------------------------------ com outras pessoas
const API = 'https://cxzzutbijljjteapowuv.supabase.co/rest/v1/rpc/', CHAVE = 'sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy';
const ERROS = { SALA_NAO_EXISTE: 'Essa sala não existe ou já foi apagada. Confira o código.', SALA_CHEIA: 'A sala já está cheia.', JA_COMECOU: 'Esse jogo já começou. Espere a próxima partida.', NOME: 'Digite o seu nome.', POUCA_GENTE: 'Ainda falta gente para começar.', EQUIPE_VAZIA: 'As duas equipes precisam de pelo menos uma pessoa.', NAO_E_SUA_VEZ: 'Agora não é a sua vez.', JA_ATIROU: 'Aí já atiraram. Escolha uma nuvem.', SEM_PODER: 'Esse poder acabou.', FROTA: 'Os navios não podem encostar. Arrume de novo.', MUITAS_SALAS: 'Muitas salas criadas agora. Tente daqui a pouco.', ALVO: 'Escolha outro mar.' };
async function rpc(nome, args) { let r; try { r = await fetch(API + nome, { method: 'POST', cache: 'no-store', headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(args) }); } catch { const x = new Error('Sem internet agora.'); x.cod = 'NET'; throw x; } const j = await r.json().catch(() => null); if (!r.ok) { const x = new Error(ERROS[j && j.message] || 'Não deu certo agora. Tente de novo.'); x.cod = j && j.message; throw x; } return j; }
const salva = () => { try { const v = JSON.parse(guarda('sala')); return v && Date.now() - v.em < 864e5 ? v : null; } catch { return null; } };
const MODOS = { duelo: ['Duelo', 'Duas pessoas, cada uma no seu celular'], equipes: ['Equipes', 'A turma dividida em duas frotas'], todos: ['Todos contra todos', 'De 3 a 6 pessoas, vence a última frota'] };
function entraSala(v) { limpa(); P.baixa = 0; humor('calmo', 0); S = { ...v, n: 0, fila: [], F: {}, est: null, hora: 0, rodada: null, tocando: false, chave: '' }; guarda('sala', JSON.stringify({ ...v, em: Date.now() })); G.multi = true; G.fase = 'sala'; G.eu = null; vista('menu'); abre('sala'); $('#sala .miolo').innerHTML = '<p>Abrindo a sala…</p>'; volta(S); acorda(); }
async function acorda() { try { await navigator.wakeLock.request('screen'); } catch {} } document.addEventListener('visibilitychange', () => { if (S && document.visibilityState === 'visible') { acorda(); busca(S); } });
async function volta(s) { while (S === s) { await busca(s); await new Promise((r) => setTimeout(r, document.hidden ? 4000 : 900)); } }
async function busca(s) {
  if (s.buscando) return; s.buscando = true; try { const e = await rpc('naval_estado', { p_codigo: s.codigo, p_token: s.token || null, p_desde: s.n }); if (S !== s) return; if (!e) { sumiu('A sala terminou. Crie outra para jogar de novo.'); return; } s.est = e; s.hora = performance.now(); s.fila.push(...e.eventos.filter((v) => v.n > s.n)); s.n = Math.max(s.n, e.n); s.rede = 0; }
  catch (x) { if (S !== s) return; if (x.cod === 'JOGADOR_NAO_EXISTE') { sumiu('Você saiu desta sala.'); return; } if (++s.rede === 4) fala('Sem internet. Tentando de novo…'); } finally { s.buscando = false; }
  if (S === s && s.est) anda(s);
}
function sumiu(t) { guarda('sala', ''); noMenu(); recado(t); }
function recado(t) { const r = $('#recado'); r.textContent = t; r.hidden = false; clearTimeout(recado.t); recado.t = setTimeout(() => { r.hidden = true; }, 3500); }
const falta = (s) => s.est.falta_ms == null ? null : Math.max(0, s.est.falta_ms - (performance.now() - s.hora));
const palDe = (s, id, k) => s.est.config.modo === 'equipes' ? PAL[id] : id === s.est.eu?.f ? PAL.meu : [PAL.polvo, PAL.p2, PAL.B, PAL.p3, PAL.p4, PAL.p5][k % 6];
function montaFrotas(s) { s.F = {}; s.est.frotas.forEach((f, k) => { const q = novaFrota(f.id, f.nome, palDe(s, f.id, k), f.nav); f.tiros.forEach(([i, r]) => q.tiros.set(i, r)); q.afund = f.afund.slice(); q.viva = f.viva; q.golf = f.golf; q.raj = f.raj; s.F[f.id] = q; }); }
const nomeDe = (s, id) => s.est.jogadores.find((j) => j.id === id)?.nome || '';
async function anda(s) { // uma coisa de cada vez: primeiro as jogadas que chegaram, depois a tela
  if (s.tocando) return; s.tocando = true; try { const e = s.est;
    if (e.config.ceu !== G.ceu) { G.ceu = e.config.ceu; pintaCeu(); }
    if (e.estado === 'aberta') { s.fila = []; if (s.rodada !== null || G.fase !== 'sala') { limpa(); s.rodada = null; s.arrumou = null; G.fase = 'sala'; humor('calmo', 0); P.baixa = 0; vista('menu'); } telaSala(s); return; }
    if (e.estado === 'arrumar') { s.fila = []; fasePrep(s); return; }
    if (s.rodada !== e.rodada) { s.rodada = e.rodada; s.fila = []; s.chave = ''; s.alvo = null; montaFrotas(s); iniciaMares(s); }
    if (s.fila.length > 4) { s.fila = []; montaFrotas(s); iniciaMares(s); s.chave = ''; }
    while (s.fila.length) { await joga(s, s.fila.shift()); if (S !== s) return; }
    if (s.est.rodada !== s.rodada || !['batalha', 'fim'].includes(s.est.estado)) return; s.est.frotas.forEach((f) => { const q = s.F[f.id]; q.golf = f.golf; q.raj = f.raj; q.viva = f.viva; });
    if (s.est.estado === 'fim') await fimMulti(s); else situa(s);
  } finally { s.tocando = false; }
}
function iniciaMares(s) { limpa(); P.baixa = 0; humor('calmo', 0); abre('jogo'); const meu = s.est.eu?.f, l = Object.values(s.F); G.eu = meu ? s.F[meu] : null; mostra(LM, G.eu || l[0], !!G.eu); const o = l.find((f) => f.id !== LM.id && f.viva) || l.find((f) => f.id !== LM.id); mostra(LI, o, false); vista('inimigo'); }
function fasePrep(s) {
  const e = s.est, f = e.frotas.find((q) => q.id === e.eu?.f); $('#tempo').hidden = false;
  if (s.arrumou !== e.rodada && f && !f.pronto) { s.arrumou = e.rodada; limpa(); abre('jogo'); G.eu = null; G.palMeu = e.config.modo === 'equipes' ? PAL[f.id] : PAL.meu; arruma(f.nav, e.config.modo === 'equipes' ? 'Combinem e arrumem a frota da equipe!' : 'Arraste os navios. Toque em um para girar.', (nav) => mandaFrota(s, nav)); return; }
  if (f && !f.pronto) { const t = falta(s); if (t !== null && t < 2500 && G.fase === 'arruma' && !$('#pronto').disabled) $('#pronto').click(); return; }
  if (G.fase !== 'pronto') { if (!f) { limpa(); abre('jogo'); vista('menu'); } G.fase = 'pronto'; G.eu = null; A.k = -1; luzes(null); painel(LM); $('#arruma').hidden = true; $('#poderes').hidden = true; } const n = e.frotas.filter((q) => !q.pronto && q.viva).map((q) => q.nome); fala(n.length ? 'Arrumando os navios: ' + n.join(', ') : 'Vai começar!');
}
async function mandaFrota(s, nav) { try { await rpc('naval_agir', { p_token: s.token, p_tipo: 'frota', p_valor: nav }); } catch (x) { if (x.cod !== 'JA_PASSOU') { fala(x.message); $('#pronto').disabled = $('#misturar').disabled = false; return; } } busca(s); }
function situa(s) {
  const e = s.est, meu = e.eu?.f, minha = e.vez === meu && !!meu && e.mira === e.eu.id, ch = [e.rodada, e.n, e.vez, e.mira].join(); $('#tempo').hidden = false; if (s.chave === ch && !(minha && G.fase === 'espera')) return; const novo = s.chave !== ch; s.chave = ch; const quem = nomeDe(s, e.mira), eq = e.config.modo === 'equipes'; G.modo = '';
  if (minha || e.vez === meu) { const viv = Object.values(s.F).filter((f) => f.viva && f.id !== meu); if (!s.alvo || !viv.some((f) => f.id === s.alvo)) s.alvo = viv[0].id; if (LI.id !== s.alvo) mostra(LI, s.F[s.alvo], false); vista('inimigo'); if (minha) { G.fase = 'minha'; miraEm(-1); fala(eq ? 'A mira está com você! Toque numa nuvem.' : 'Sua vez! Toque numa nuvem.'); if (novo) { som.vez(); vibra([60, 60, 60]); voz('n-vez'); } } else { G.fase = 'assiste'; fala(`${quem} está com a mira. Ajudem!`); } }
  else { G.fase = 'assiste'; const morto = meu && !s.F[meu].viva; if (meu && !morto) vista('meu'); else if (e.vez === LM.id) vista('inimigo'); else if (!meu && LM.id !== e.vez && Object.keys(s.F).length === 2) vista('meu'); else vista('inimigo'); fala(eq ? `Vez da ${s.F[e.vez].nome}: ${quem} está mirando…` : morto ? `Sua frota afundou. Vez de ${quem}…` : `Vez de ${quem}…`); }
  painel();
}
async function joga(s, v) {
  const meu = s.est.eu?.f, eq = s.est.config.modo === 'equipes'; if (v.t === 'saiu') { fala(`${v.quem} saiu do jogo.`); if (s.F[v.de]) s.F[v.de].viva = false; await depois(1.4); return; } if (v.t === 'passou') { fala(v.de === meu ? 'O tempo acabou! Perdeu a vez.' : 'O tempo acabou. Passou a vez.'); await depois(1.1); return; }
  const dois = Object.keys(s.F).length === 2; let L = LI; G.fase = 'espera'; G.modo = ''; miraEm(-1);
  if (LM.id === v.para && (meu || dois)) L = LM; else { if (!meu && !dois && LM.id !== v.de) { if (LI.id === v.de) mostra(LI, s.F[v.para], false); mostra(LM, s.F[v.de], false); } if (LI.id !== v.para) mostra(LI, s.F[v.para], false); }
  const troca = C.modo !== (L === LI ? 'inimigo' : 'meu'); vista(L === LI ? 'inimigo' : 'meu'); painel(L); const eu = v.de === meu && v.quem === s.est.eu?.nome, contra = v.para === meu, alvo = s.F[v.para].nome; if (!eu) fala(contra ? `${v.quem} atirou no seu mar!` : `${v.quem} atirou ${eq ? 'na' : 'em'} ${alvo}!`); if (troca) await depois(.9);
  if (v.t === 'golf') { fala(eu ? 'O golfinho foi procurar…' : `O golfinho de ${v.quem} foi espiar ${contra ? 'o seu mar' : 'o mar ' + (eq ? 'da ' : 'de ') + alvo}!`); await golfinho(L, v.i, v.ach); if (eu || (v.ach && eq)) fala(v.ach.length ? 'Tem navio nas nuvens marcadas!' : 'Nada por aqui. Atire em outro lugar!'); await depois(.5); return; }
  if (eu) fala('Fogo!'); await disparo(L, v.r, v.af, L === LM ? () => V(ale(-2, 2), 2, -11) : v.de === LM.id ? doMeuNavio : () => V(de([-13, 13]), 3, ZI + ale(-3, 3))); if (S !== s) return; const fogo = v.r.some((q) => q[1] === 'f'); if (v.fora) s.F[v.para].viva = false; painel(L);
  if (contra) { if (fogo) { grito(v.af.length ? 'Perdemos um!' : 'Ai!', '#ff5a4a'); voz(v.af.length ? 'n-perdemos' : 'n-ai'); humor('rindo', 1.2); } else { grito(de(['Errou!', 'Ufa!']), '#7ff0ff'); voz('n-errou-1', 'n-errou-2'); } } else { reage(v.af.length ? 'afundou' : fogo ? 'fogo' : 'agua'); humor(fogo ? 'bravo' : 'rindo', 1.3); }
  await depois(v.af.length ? 1.8 : 1.05); if (v.fora && S === s) { fala(contra ? 'Sua frota inteira afundou!' : `A frota ${eq ? 'da ' : 'de '}${alvo} afundou inteira!`); await depois(1.2); }
}
async function fimMulti(s) {
  const e = s.est; if (s.chave === 'fim' + e.rodada) return; s.chave = 'fim' + e.rodada; $('#tempo').hidden = true; $('#alvos').hidden = true; const meu = e.eu?.f, g = e.vence && s.F[e.vence], v = !meu || e.vence === meu; G.fase = v ? 'vence' : 'perde'; painel(); await festeja(v); if (S !== s) return; const eq = e.config.modo === 'equipes';
  placa(!g ? 'Fim!' : meu ? (v ? 'Vitória!' : 'Quase!') : 'Fim de jogo!', !g ? 'A partida foi encerrada.' : v && meu ? (eq ? 'Sua equipe afundou a frota toda!' : 'Você venceu a batalha!') : `${g.nome} venceu a batalha!` + (s.host ? '' : ' Espere quem criou a sala começar de novo.'), v && g ? 3 : -1, !!s.host);
}
function telaSala(s) {
  const e = s.est, m = e.config.modo, n = e.jogadores.length, min = m === 'todos' ? 3 : 2, eq = m === 'equipes', pode = eq ? ['A', 'B'].every((f) => e.jogadores.some((j) => j.f === f)) : n >= min, ch = 'sala' + e.versao; if (s.chave === ch) return; s.chave = ch; abre('sala'); $('#sala h2').textContent = MODOS[m][0];
  const link = location.origin + location.pathname + '?sala=' + e.codigo, gente = (f) => e.jogadores.filter((j) => !f || j.f === f).map((j) => `<li${j.id === e.eu?.id ? ' class="eu"' : ''}>${esc(j.nome)}</li>`).join('');
  $('#sala .miolo').innerHTML = `<div class="convite"><div class="qr">${qr(link)}</div><div><span>Aponte a câmera do celular ou digite o código:</span><strong>${esc(e.codigo)}</strong><button id="chamar">Mandar o convite</button></div></div>${eq ? `<div class="times"><div style="--c:#ff4d3d"><b>Equipe Vermelha</b><ul>${gente('A')}</ul></div><div style="--c:#2577ff"><b>Equipe Azul</b><ul>${gente('B')}</ul></div></div>${e.eu ? '<button id="mudar">Trocar de equipe</button>' : ''}` : `<ul class="gente">${gente() || '<li class="vazio">Esperando o pessoal entrar…</li>'}</ul>`}${s.host ? `<button class="gordo" id="iniciar" ${pode ? '' : 'disabled'}>Começar</button>${pode ? '' : `<p>${eq ? 'Falta gente nas duas equipes.' : m === 'todos' ? 'Precisa de pelo menos 3 pessoas.' : 'Falta a outra pessoa entrar.'}</p>`}` : '<p>Espere quem criou a sala começar.</p>'}`;
  $('#chamar').onclick = async () => { const t = `Vem jogar Batalha Naval comigo! Sala ${e.codigo}: ${link}`; try { if (navigator.share) { await navigator.share({ text: t }); return; } await navigator.clipboard.writeText(t); recado('Convite copiado! É só colar na conversa.'); } catch (x) { if (x.name !== 'AbortError') recado('Mande este código: ' + e.codigo); } };
  if ($('#mudar')) $('#mudar').onclick = async () => { som.clique(); try { await rpc('naval_agir', { p_token: s.token, p_tipo: 'time' }); } catch (x) { recado(x.message); } busca(s); }; if ($('#iniciar')) $('#iniciar').onclick = () => { som.abre(); som.clique(); comanda(s, 'comecar'); };
}
async function comanda(s, a) { try { await rpc('naval_comandar', { p_codigo: s.codigo, p_host: s.host, p_acao: a }); } catch (x) { recado(x.message); } await busca(s); }
function qr(t) { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
async function manda(i) {
  const s = S, f = LI.f, tipo = { golfinho: 'golf', rajada: 'raj' }[G.modo] || 'tiro'; if (tipo !== 'golf' && (tipo === 'raj' ? linha(i) : [i]).every((k) => f.tiros.has(k))) { fala('Aí já atiraram. Escolha uma nuvem.'); return; } G.fase = 'espera'; G.modo = ''; miraEm(-1); painel(); fala(tipo === 'golf' ? 'O golfinho foi procurar…' : 'Fogo!');
  try { await rpc('naval_agir', { p_token: s.token, p_tipo: tipo, p_valor: { alvo: f.id, i } }); } catch (x) { if (S === s) { s.chave = ''; fala(x.message); } } if (S === s) busca(s);
}
setInterval(() => { const s = S; if (!s || !s.est || $('#tempo').hidden) return; const t = falta(s); if (t === null) return; $('#tempo').textContent = Math.max(0, Math.ceil(t / 1000) - (s.est.estado === 'batalha' ? 5 : 0)); $('#tempo').classList.toggle('corre', t < 11000); if (t === 0 && s.token && !s.passando) { s.passando = true; setTimeout(async () => { if (S === s && falta(s) === 0) { try { await rpc('naval_agir', { p_token: s.token, p_tipo: 'passar' }); } catch {} } s.passando = false; if (S === s) busca(s); }, 1300 + Math.random() * 1500); } }, 250);

// ------------------------------------------------------------------ toque e teclado
const raio = new THREE.Raycaster(), plano = new THREE.Plane(V(0, 1, 0), -.45), ponto = V(0, 0, 0);
function celula(ev) { raio.setFromCamera(new THREE.Vector2(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2), cam); if (!raio.ray.intersectPlane(plano, ponto)) return -1; const x = Math.floor(ponto.x + 4), y = Math.floor(ponto.z - ZI + 4); return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x; }
let dedo = false;
tela.addEventListener('pointerdown', (e) => { som.abre(); if (G.fase === 'arruma' && !$('#pronto').disabled) { try { tela.setPointerCapture(e.pointerId); } catch {} pega(e); return; } if (G.fase !== 'minha') return; dedo = true; miraEm(celula(e)); });
tela.addEventListener('pointermove', (e) => { if (G.fase === 'arruma') return leva(e); if (G.fase === 'minha' && (dedo || e.pointerType === 'mouse')) miraEm(celula(e)); });
tela.addEventListener('pointerup', (e) => { if (A.k >= 0) return larga(); if (!dedo) return; dedo = false; const i = celula(e); if (i >= 0) atira(i); else miraEm(-1); });
tela.addEventListener('pointercancel', () => { if (A.k >= 0) larga(); dedo = false; miraEm(-1); });
tela.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (G.fase !== 'minha') return; if (d) { e.preventDefault(); const i = mira.i < 0 ? 27 : mira.i, x = Math.min(7, Math.max(0, i % N + d[0])), y = Math.min(7, Math.max(0, Math.floor(i / N) + d[1])); miraEm(y * N + x); fala('Mira em ' + LETRAS[x] + (y + 1)); } else if ((e.key === 'Enter' || e.key === ' ') && mira.i >= 0) { e.preventDefault(); atira(mira.i); } });
const arma = (m, t) => { if (G.fase !== 'minha') return; som.clique(); G.modo = G.modo === m ? '' : m; fala(G.modo ? t : 'Sua vez! Toque numa nuvem.'); painel(); };
$('#golfinho').onclick = () => arma('golfinho', 'Toque onde o golfinho vai procurar.'); $('#rajada').onclick = () => arma('rajada', 'Toque numa nuvem: saem três mísseis!');
const ir = (id) => () => { som.abre(); som.clique(); abre(id); }, cheia = () => { const d = document.documentElement; if (matchMedia('(pointer: coarse)').matches && d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); };
$('#bsolo').onclick = ir('solo'); $('#bamigos').onclick = ir('amigos'); $('#bajuda').onclick = ir('ajuda'); $('#bcodigo').onclick = () => { ir('entrar')(); $('#codigo').value = ''; $('#nome2').value = guarda('nome') || ''; $('#lcodigo').hidden = false; $('#codigo').focus(); };
document.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = ir(b.dataset.ir); });
$('#jogar').onclick = () => { cheia(); comeca(); };
$('#denovo').onclick = async () => { if (!S) return comeca(); const s = S; som.clique(); await comanda(s, 'zerar'); await comanda(s, 'comecar'); };
async function sai() { const s = S; som.clique(); if (s) { guarda('sala', ''); if (s.token) rpc('naval_agir', { p_token: s.token, p_tipo: 'sair' }).catch(() => {}); if (s.host && !s.token && s.est && ['arrumar', 'batalha'].includes(s.est.estado)) rpc('naval_comandar', { p_codigo: s.codigo, p_host: s.host, p_acao: 'encerrar' }).catch(() => {}); if (location.search) history.replaceState(null, '', location.pathname); } noMenu(); }
$('#trocar').onclick = sai; $('#sairsala').onclick = sai; let querSair = 0; $('#sair').onclick = () => { if (S && Date.now() - querSair > 3000) { querSair = Date.now(); recado('Toque de novo para sair do jogo.'); return; } sai(); };
$('#voltar').onclick = () => { som.abre(); const v = salva(); if (v) entraSala(v); else noMenu(); };
let modoNovo = 'duelo'; $('#cartoes').innerHTML = Object.entries(MODOS).map(([k, [t, d]]) => `<button data-m="${k}"><b>${t}</b><span>${d}</span></button>`).join(''); document.querySelectorAll('#cartoes button').forEach((b) => { b.onclick = () => { modoNovo = b.dataset.m; ir('criar')(); $('#criar h2').textContent = MODOS[modoNovo][0]; $('#nome').value = guarda('nome') || ''; }; });
async function cria(tv) { const nome = $('#nome').value.trim(); if (!tv && !nome) { recado('Digite o seu nome.'); $('#nome').focus(); return; } const bs = $('#criar').querySelectorAll('button'); bs.forEach((b) => { b.disabled = true; }); try { som.abre(); const r = await rpc('naval_criar', { p_nome: '', p_config: { modo: modoNovo, ceu: G.ceu, tv: tv ? 'sim' : 'nao' } }), v = { codigo: r.codigo, host: r.host, tv }; if (!tv) { v.token = (await rpc('naval_entrar', { p_codigo: r.codigo, p_nome: nome })).token; guarda('nome', nome); } cheia(); entraSala(v); } catch (x) { recado(x.message); } bs.forEach((b) => { b.disabled = false; }); }
$('#fcriar').onsubmit = (e) => { e.preventDefault(); cria(false); }; $('#soutv').onclick = () => cria(true);
$('#fentrar').onsubmit = async (e) => { e.preventDefault(); const c = $('#codigo').value.trim().toUpperCase(), n = $('#nome2').value.trim(); if (c.length < 5) { recado('Digite o código de 5 letras.'); return; } if (!n) { recado('Digite o seu nome.'); return; } const b = $('#fentrar button'); b.disabled = true; try { som.abre(); const r = await rpc('naval_entrar', { p_codigo: c, p_nome: n }); guarda('nome', n); cheia(); entraSala({ codigo: r.sala, token: r.token }); } catch (x) { recado(x.message); } b.disabled = false; };
function entrada() { const c = (new URLSearchParams(location.search).get('sala') || '').toUpperCase(); if (!c) return; const v = salva(); if (v && v.codigo === c) { entraSala(v); return; } abre('entrar'); $('#codigo').value = c; $('#lcodigo').hidden = true; $('#nome2').value = guarda('nome') || ''; }
function iconeSom() { $('#som').setAttribute('aria-pressed', som.on); $('#som .on').style.display = som.on ? '' : 'none'; $('#som .off').style.display = som.on ? 'none' : ''; } $('#som').onclick = () => { som.on = !som.on; guarda('som', som.on ? '1' : '0'); som.abre(); iconeSom(); som.clique(); }; iconeSom(); som.vez = () => { [660, 880, 1100].forEach((f, k) => som.tom(f, f, .16, 'triangle', .2, k * .1)); };
function escolhas(id, v, f) { const l = [...document.querySelectorAll(id + ' button')], pinta = (x) => l.forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === String(x))); pinta(v); l.forEach((b) => { b.onclick = () => { som.abre(); som.clique(); pinta(b.dataset.v); f(b.dataset.v); }; }); }
escolhas('#niveis', G.nivel, (v) => { G.nivel = +v; guarda('nivel', v); }); if (!CEUS[G.ceu]) G.ceu = 'dia'; escolhas('#ceus', G.ceu, (v) => { G.ceu = v; guarda('ceu', v); pintaCeu(); });
function pintaCeu() { const c = CEUS[G.ceu]; U.fundo.value.set(c.fundo); U.raso.value.set(c.raso); U.espuma.value.set(c.espuma); U.alto.value.set(c.alto); U.baixo.value.set(c.baixo); U.estrela.value = G.ceu === 'noite' ? .8 : 0; mNuvem.color.set(c.nuvem); sol.color.set(c.cor); sol.intensity = c.f; sol.position.set(...c.sol); ceuLuz.intensity = c.h; ceuLuz.groundColor.set(c.chao); document.body.style.background = c.fundo; }

// ------------------------------------------------------------------ laço
let antes = 0, soma = 0, quadros = 0, medido = 0, vel = 1;
function quadro(agora) {
  const dt = Math.min(.05, (agora - antes) / 1000 || .016) * vel; antes = agora; U.t.value += dt; const t = U.t.value; anims.forEach((a) => { if (a.g !== geracao) { anims.delete(a); return; } a.t += dt; const k = Math.min(1, a.t / a.d); a.f(k, dt); if (k >= 1) { anims.delete(a); a.ok(); } });
  [...LM.navs, ...LI.navs, ...enfeites].forEach((n, k) => { if (!n || n.userData.morto || n.userData.mao) return; const c = n.userData.corpo; c.position.y = Math.sin(t * 1.7 + k * 2) * .06; c.rotation.x = Math.sin(t * 1.3 + k) * .06; c.rotation.z = Math.sin(t * 1.1 + k * 1.5) * .025; c.children.forEach((o) => { if (o.userData.helice) o.rotation.x = t * 9; }); });
  for (const L of [LI, LM]) L.dest.forEach((d) => { d.o.position.y = Math.sin(t * 2 + d.i) * .05; d.ac += dt; if (d.ac > .11) { d.ac = 0; const f = Math.random() < .62; solta(V(d.p.x + ale(-.16, .16), d.meu ? .7 : .45, d.p.z + ale(-.16, .16)), { vy: ale(.8, 1.8), vx: ale(-.15, .25), cor: f ? de(['#ffd21f', '#ff8a1f', '#ff4d1f']) : de(['#4b4263', '#6d6488']), r: f ? ale(.13, .24) : ale(.14, .26), vida: f ? .5 : 1.1 }); } });
  for (const L of [LI, LM]) L.marcas.forEach((m, k) => { if (m.visible) { m.position.y = Math.abs(Math.sin(t * 4 + k)) * .3; m.rotation.y = t * 2; } }); if (mira.visivel) mira.g.children.forEach((g) => { g.rotation.y = t * 1.2; g.scale.setScalar(1 + Math.sin(t * 7) * .07); });
  nuvensCeu.position.x = Math.sin(t * .03) * 9; moveNeblina(LI, t); moveNeblina(LM, t); movePolvo(t); moveParticulas(dt); moveCamera(dt, t); abobada.position.copy(cam.position); R.render(cena, cam);
  // aparelho fraco: baixa a nitidez para não travar
  if (!TESTE && medido < 3 && document.visibilityState === 'visible') { soma += dt; if (++quadros === 50) { if (soma / 50 > .03) { medido++; if (medido === 1) dpr = Math.min(dpr, 1.25); else { dpr = .9; R.shadowMap.enabled = false; cena.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); } R.setPixelRatio(dpr); tamanho(); } soma = quadros = 0; } }
  requestAnimationFrame(quadro);
}
if (TESTE) window.__naval = { G, C, atira, celula, cam, pos, R, LI, LM, S: () => S, vel: (v) => { vel = v; }, info: () => R.info.render };
pintaCeu(); tamanho(); noMenu(); moveCamera(1, 0); C.p.copy(C.tp); C.a.copy(C.ta); requestAnimationFrame(quadro); entrada();
