// Pesebre Salesiano · Perú — Concepto A: portal andino junto a la Basílica de María Auxiliadora (Breña, Lima).
// Escena procedural (three.js r160). Metros, piso y=0, frente hacia +Z.
import * as THREE from 'three';

const DEG = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const V2 = (x, y) => new THREE.Vector2(x, y);
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ======================================================================= textos
export const SUBTITULOS = [
  { ini: 0,  fin: 7,  txt: 'En Lima, junto a la Basílica de María Auxiliadora, los Andes se acercan para contar una historia.' },
  { ini: 7,  fin: 16, txt: 'En un portal de adobe e ichu nace Jesús. María y José lo contemplan, y la estrella guía a los pastores y sus llamas.' },
  { ini: 16, fin: 25, txt: 'Llegan también los Reyes Magos, y el ángel anuncia: «Gloria a Dios en el cielo».' },
  { ini: 25, fin: 34, txt: 'Al lado, Don Bosco acoge a los jóvenes con razón, religión y amor, como la familia salesiana en el Perú.' },
  { ini: 34, fin: 41, txt: 'Pesebre salesiano del Perú: buenos cristianos y honrados ciudadanos.' },
];

export const FICHAS = {
  portal:   { titulo: 'Portal andino', grupo: 'Natividad', texto: 'Choza de adobe con techo de ichu, la paja de las punas, adornada con una guirnalda de flores.' },
  nino:     { titulo: 'Niño Jesús', grupo: 'Natividad', texto: 'Recostado en el pesebre sobre paja: centro de toda la escena.' },
  maria:    { titulo: 'María', grupo: 'Natividad', texto: 'Madre de Jesús. Don Bosco difundió su devoción como María Auxiliadora.' },
  jose:     { titulo: 'José', grupo: 'Natividad', texto: 'Esposo de María y custodio de la Sagrada Familia.' },
  estrella: { titulo: 'Estrella de Belén', grupo: 'Natividad', texto: 'Guía a pastores y reyes hacia el portal.' },
  angel:    { titulo: 'Ángel del anuncio', grupo: 'Natividad', texto: 'Proclama «Gloria in excelsis Deo»: Gloria a Dios en el cielo.' },
  reyes:    { titulo: 'Reyes Magos', grupo: 'Natividad', texto: 'Traen oro, incienso y mirra al Niño.' },
  pastores: { titulo: 'Pastores andinos', grupo: 'Identidad andina', texto: 'Con poncho, chullo y montera bajan de las alturas con sus llamas y alpacas.' },
  camelidos:{ titulo: 'Llamas y alpacas', grupo: 'Identidad andina', texto: 'Camélidos de los Andes, enjaezados con mantas tejidas y borlas de colores como en las fiestas andinas.' },
  montanas: { titulo: 'Los Andes', grupo: 'Paisaje', texto: 'Cumbres nevadas y andenes, las terrazas de cultivo heredadas de las culturas andinas.' },
  arboles:  { titulo: 'Molle y queñua', grupo: 'Paisaje', texto: 'Árboles de los valles y de las alturas andinas.' },
  retama:   { titulo: 'Retama', grupo: 'Paisaje', texto: 'Arbusto de flores amarillas presente en muchos paisajes andinos.' },
  alfombra: { titulo: 'Alfombra de flores', grupo: 'Tradición', texto: 'Inspirada en las alfombras de pétalos de las fiestas religiosas del Perú.' },
  basilica: { titulo: 'Basílica de María Auxiliadora (Breña, Lima)', grupo: 'Obra salesiana', texto: 'Evocación del templo salesiano, modelada a partir de fotografías; no es una réplica exacta.' },
  colegio:  { titulo: 'Obra salesiana de Breña', grupo: 'Obra salesiana', texto: 'Representación simplificada del edificio contiguo a la basílica.' },
  donbosco: { titulo: 'San Juan Bosco (1815–1888)', grupo: 'Carisma salesiano', texto: 'Fundador de los Salesianos. Educó con el Sistema Preventivo: razón, religión y amor.' },
  jovenes:  { titulo: 'Jóvenes del oratorio', grupo: 'Carisma salesiano', texto: 'Patio, juego y amistad: en el oratorio salesiano la educación empieza por el encuentro.' },
};

// ======================================================================= texturas procedurales (color + relieve)
const canv = new Map(), texs = new Map();
function lienzo(clave, w, h, dibujar) {
  if (!canv.has(clave)) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; dibujar(cv.getContext('2d'), w, h); canv.set(clave, cv); }
  return canv.get(clave);
}
function normalDe(cv, fuerza) {
  const w = cv.width, h = cv.height, src = cv.getContext('2d').getImageData(0, 0, w, h).data;
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const g = out.getContext('2d'), img = g.createImageData(w, h), d = img.data;
  const L = (x, y) => { x = (x + w) % w; y = (y + h) % h; const i = (y * w + x) * 4; return (src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11) / 255; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (L(x + 1, y) - L(x - 1, y)) * fuerza, dy = (L(x, y + 1) - L(x, y - 1)) * fuerza;
    const n = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx / n * 0.5 + 0.5) * 255; d[i + 1] = (dy / n * 0.5 + 0.5) * 255; d[i + 2] = (1 / n * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return out;
}
function tex(clave, rep = [1, 1], tipo = 'color', fuerza = 3) {
  const k = clave + '|' + tipo + '|' + rep.join(',');
  if (texs.has(k)) return texs.get(k);
  let cv = canv.get(clave);
  if (tipo === 'normal') { const kn = clave + '|N'; if (!canv.has(kn)) canv.set(kn, normalDe(cv, fuerza)); cv = canv.get(kn); }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8;
  if (tipo === 'color') t.colorSpace = THREE.SRGBColorSpace;
  texs.set(k, t); return t;
}
function ruido(g, w, h, n, a, R) { for (let i = 0; i < n; i++) { const v = R() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${a * R()})`; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); } }

function prepararTexturas() {
  if (canv.size) return;
  lienzo('piedra', 256, 256, (g, w, h) => {
    const R = rng(3); g.fillStyle = '#6e5a46'; g.fillRect(0, 0, w, h);
    for (let y = 0, f = 0; y < h; y += 32, f++) for (let x = -(f % 2) * 32; x < w; x += 64) {
      const t = 140 + R() * 24; g.fillStyle = `rgb(${t + 26},${t + 4},${t - 24})`; g.fillRect(x + 2, y + 2, 60, 28);
      g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x + 2, y + 2, 60, 4);
    }
    ruido(g, w, h, 6000, 0.1, R);
  });
  lienzo('techo', 128, 128, (g, w, h) => {
    const R = rng(4); g.fillStyle = '#5f554b'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) for (let x = -(y / 8 % 2) * 8; x < w; x += 16) { const t = 95 + R() * 25; g.fillStyle = `rgb(${t + 12},${t + 2},${t - 8})`; g.fillRect(x + 1, y + 1, 14, 6); }
  });
  lienzo('domo', 256, 128, (g, w, h) => {
    g.fillStyle = '#a3896c'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { g.fillStyle = '#6b5640'; g.fillRect(x, 0, 3, h); }
    for (let y = 0; y < h; y += 10) for (let x = 0; x < w; x += 16) { g.strokeStyle = 'rgba(80,60,40,.45)'; g.beginPath(); g.arc(x + 8, y, 7, 0, Math.PI); g.stroke(); }
  });
  lienzo('colegio', 512, 128, (g, w, h) => {
    g.fillStyle = '#a58b6c'; g.fillRect(0, 0, w, h); g.fillStyle = '#8f7658'; g.fillRect(0, 0, w, 10); g.fillRect(0, 62, w, 4); g.fillRect(0, h - 8, w, 8);
    for (let fila = 0; fila < 2; fila++) for (let x = 10; x < w; x += 32) { const y = 18 + fila * 52;
      g.fillStyle = '#d6c8b0'; g.fillRect(x - 3, y - 3, 18, 36); g.fillStyle = '#34302e'; g.fillRect(x, y, 12, 30); g.fillStyle = '#6d6a66'; g.fillRect(x + 5.5, y, 1, 30); g.fillRect(x, y + 12, 12, 1); }
    ruido(g, w, h, 4000, 0.06, rng(9));
  });
  lienzo('adoquin', 256, 256, (g, w, h) => {
    const R = rng(11); g.fillStyle = '#6f6a62'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { const t = 175 + R() * 30; g.fillStyle = `rgb(${t},${t - 6},${t - 18})`; g.fillRect(x + 2, y + 2, 28, 28); }
    ruido(g, w, h, 7000, 0.08, R);
  });
  lienzo('tierra', 256, 256, (g, w, h) => {
    const R = rng(31); g.fillStyle = '#7a6a45'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { const x = R() * w, y = R() * h; g.fillStyle = R() < 0.6 ? `rgba(${70 + R() * 40},${100 + R() * 50},${40 + R() * 20},.7)` : `rgba(${130 + R() * 40},${105 + R() * 30},${60},.6)`; g.beginPath(); g.arc(x, y, 1 + R() * 5, 0, 7); g.fill(); }
    ruido(g, w, h, 5000, 0.1, R);
  });
  for (const seed of [0, 1, 2, 3, 4]) lienzo('tejido' + seed, 128, 128, (g, w, h) => {
    const R = rng(seed + 40);
    const pal = [['#b5122e', '#f2b705', '#0b6e4f', '#1c3b8c', '#e85d04', '#f5f0e1', '#7b2d8b'], ['#d00000', '#ffba08', '#3f88c5', '#032b43', '#136f63', '#ffffff', '#e5383b'],
      ['#9d0208', '#e85d04', '#ffba08', '#f8f4e3', '#2b2d42'], ['#5a189a', '#ff006e', '#ffbe0b', '#3a86ff', '#ffffff'], ['#6a040f', '#dc2f02', '#ffba08', '#1b4332', '#f8f4e3']][seed];
    let y = 0;
    while (y < h) { const bh = 4 + Math.floor(R() * 14), col = pal[Math.floor(R() * pal.length)];
      g.fillStyle = col; g.fillRect(0, y, w, bh);
      if (bh > 9) { g.fillStyle = pal[Math.floor(R() * pal.length)]; for (let x = 0; x < w; x += bh) { g.beginPath(); g.moveTo(x, y + bh / 2); g.lineTo(x + bh / 2, y + 1); g.lineTo(x + bh, y + bh / 2); g.lineTo(x + bh / 2, y + bh - 1); g.fill(); } }
      y += bh; }
    for (let y2 = 0; y2 < h; y2 += 2) { g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, y2, w, 1); }       // trama del tejido
    for (let x2 = 0; x2 < w; x2 += 3) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x2, 0, 1, h); }
  });
  lienzo('lana', 128, 128, (g, w, h) => {
    const R = rng(50); g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const v = 190 + R() * 60; g.strokeStyle = `rgba(${v},${v - 6},${v - 18},.8)`; g.lineWidth = 1.5; g.beginPath(); const x = R() * w, y = R() * h; g.arc(x, y, 2 + R() * 3, R() * 6, R() * 6 + 3); g.stroke(); }
  });
  lienzo('ichu', 256, 256, (g, w, h) => {
    const R = rng(13); g.fillStyle = '#8a6b33'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) { const x = R() * w, y = R() * h, l = 10 + R() * 28, t = 140 + R() * 90;
      g.strokeStyle = `rgba(${t + 30},${t + 8},${t - 60},.85)`; g.lineWidth = 1 + R(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 4, y + l); g.stroke(); }
  });
  lienzo('adobe', 256, 128, (g, w, h) => {
    const R = rng(17); g.fillStyle = '#5e4330'; g.fillRect(0, 0, w, h);
    for (let y = 0, f = 0; y < h; y += 21, f++) for (let x = -(f % 2) * 30; x < w; x += 60) { const t = 140 + R() * 30; g.fillStyle = `rgb(${t + 25},${t - 15},${t - 50})`; g.fillRect(x + 3, y + 3, 54, 15); }
    ruido(g, w, h, 4000, 0.14, R);
  });
  lienzo('madera', 64, 256, (g, w, h) => {
    const R = rng(19); g.fillStyle = '#7d5230'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(50,25,5,${0.2 + R() * 0.35})`; g.lineWidth = 1 + R() * 2; const x = R() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (R() - 0.5) * 8, h / 3, x + (R() - 0.5) * 8, 2 * h / 3, x, h); g.stroke(); }
  });
  lienzo('corteza', 64, 256, (g, w, h) => {
    const R = rng(21); g.fillStyle = '#5b3a22'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${150 + R() * 60},${80 + R() * 40},${50},.5)`; g.fillRect(R() * w, R() * h, 2 + R() * 8, 1 + R() * 3); }
    for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(30,15,5,.6)'; g.lineWidth = 2; const x = R() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - 0.5) * 10, h); g.stroke(); }
  });
  lienzo('hojas', 128, 128, (g, w, h) => {
    const R = rng(23); g.fillStyle = '#2f4a1e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${60 + R() * 60},${100 + R() * 70},${30 + R() * 30},.85)`; g.beginPath(); g.ellipse(R() * w, R() * h, 1.5 + R() * 3, 0.8 + R() * 1.5, R() * 3, 0, 7); g.fill(); }
  });
  lienzo('roca', 256, 256, (g, w, h) => {
    const R = rng(37); g.fillStyle = '#6d6458'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const t = 80 + R() * 80; g.fillStyle = `rgba(${t + 10},${t},${t - 10},.5)`; g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x + (R() - 0.5) * 30, y + (R() - 0.5) * 18); g.fill(); }
    ruido(g, w, h, 8000, 0.12, R);
  });
  lienzo('alfombra', 512, 512, (g, w, h) => {
    const R = rng(23); g.fillStyle = '#3f7d20'; g.fillRect(0, 0, w, h);
    const pet = ['#d00000', '#ffba08', '#f48c06', '#ffffff', '#9d0208', '#e85d9e', '#7b2cbf'];
    for (let i = 0; i < 14000; i++) { g.fillStyle = `rgba(${20 + R() * 40},${80 + R() * 50},${15},.6)`; g.beginPath(); g.arc(R() * w, R() * h, 1 + R() * 2.5, 0, 7); g.fill(); }
    const cx = w / 2;
    for (let k = 0; k < 4; k++) { const cy = 64 + k * 128;
      for (let r = 56; r > 0; r -= 12) { const col = pet[(k + r / 12) % pet.length | 0]; for (let a = 0; a < 16; a++) { const ang = a / 16 * Math.PI * 2, rr = r * (a % 2 ? 0.62 : 1);
        for (let p = 0; p < 22; p++) { g.fillStyle = col; g.beginPath(); const t = R(); g.arc(cx + Math.cos(ang) * rr * 1.6 * t + (R() - .5) * 5, cy + Math.sin(ang) * rr * t + (R() - .5) * 5, 2 + R() * 2.5, 0, 7); g.fill(); } } } }
    for (const side of [0, w - 40]) for (let y = 0; y < h; y += 20) { g.fillStyle = pet[(y / 20) % pet.length | 0]; g.beginPath(); g.moveTo(side + 20, y); g.lineTo(side + 38, y + 10); g.lineTo(side + 20, y + 20); g.lineTo(side + 2, y + 10); g.fill(); }
  });
  lienzo('reloj', 128, 128, (g) => {
    g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#2b2b2b'; g.lineWidth = 4; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#2b2b2b'; g.fillRect(64 + Math.cos(a) * 50 - 2, 64 + Math.sin(a) * 50 - 2, 5, 5); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(92, 72); g.stroke();
  });
  lienzo('pancarta', 512, 96, (g, w, h) => {
    g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c99a2e'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#8a1028'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GLORIA IN EXCELSIS DEO', w / 2, h / 2 + 2);
  });
  lienzo('brillo', 128, 128, (g) => {
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64); grd.addColorStop(0, 'rgba(255,240,180,1)'); grd.addColorStop(0.25, 'rgba(255,215,120,.6)'); grd.addColorStop(1, 'rgba(255,200,80,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  });
  lienzo('borde', 256, 256, (g) => {   // máscara de bordes suaves para bases sobre el piso real
    const grd = g.createRadialGradient(128, 128, 60, 128, 128, 128); grd.addColorStop(0, '#fff'); grd.addColorStop(0.75, '#fff'); grd.addColorStop(1, '#000');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  });
}

// ======================================================================= materiales
const mats = new Map();
function M(color, o = {}) {
  const { r = 0.8, m = 0, map = null, nm = null, ns = 1, side = THREE.FrontSide, em = null, emI = 1, transp = false, alphaMap = null, vc = false } = o;
  const k = [color, r, m, map && map.uuid, nm && nm.uuid, ns, side, em, emI, transp, alphaMap && alphaMap.uuid, vc].join('|');
  if (!mats.has(k)) {
    const mt = new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, map, side, vertexColors: vc });
    if (nm) { mt.normalMap = nm; mt.normalScale.set(ns, ns); }
    if (em) { mt.emissive = new THREE.Color(em); mt.emissiveIntensity = emI; }
    if (alphaMap) { mt.alphaMap = alphaMap; mt.transparent = true; mt.depthWrite = false; }
    if (transp) { mt.transparent = true; mt.depthWrite = false; }
    mats.set(k, mt);
  }
  return mats.get(k);
}
const T = (clave, rep, fuerza) => ({ map: tex(clave, rep), nm: tex(clave, rep, 'normal', fuerza) });
const ORO = () => M('#d9a93e', { r: 0.22, m: 1 });
const PIEL = () => M('#c3906a', { r: 0.55 });
const VIDRIO = () => M('#243247', { r: 0.15, m: 0.4 });
const HIERRO = () => M('#1d1d1f', { r: 0.45, m: 0.7 });
const PIEDRA = (rx = 1, ry = 1) => M('#dcbd9c', { ...T('piedra', [Math.max(1, Math.round(rx * 4)), Math.max(1, Math.round(ry * 8))], 4), r: 0.9 });
const TECHO = (rep = [6, 6]) => M('#b9a58f', { ...T('techo', rep, 3), r: 0.9 });
const TELA = (seed, rep = [3, 1]) => M('#ffffff', { ...T('tejido' + seed, rep, 2.5), r: 0.85, side: THREE.DoubleSide });
const LANA = (color) => M(color, { ...T('lana', [3, 3], 5), r: 1 });

// ======================================================================= utilidades de malla (geometrías compartidas)
const geos = new Map();
const G = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
const caja = (w, h, d) => G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const cil = (rt, rb, h, s = 20, open = false) => G(`c${rt},${rb},${h},${s},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, s, 1, open));
const esf = (r, ws = 24, hs = 16, ts = 0, tl = Math.PI) => G(`s${r},${ws},${hs},${ts},${tl}`, () => new THREE.SphereGeometry(r, ws, hs, 0, Math.PI * 2, ts, tl));
const toro = (r, t, rs = 8, ts = 32, arc = Math.PI * 2) => G(`t${r},${t},${rs},${ts},${arc}`, () => new THREE.TorusGeometry(r, t, rs, ts, arc));
const cono = (r, h, s = 20, open = false) => G(`k${r},${h},${s},${open}`, () => new THREE.ConeGeometry(r, h, s, 1, open));

function mk(padre, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], esc = null) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.rotation.set(rot[0] * DEG, rot[1] * DEG, rot[2] * DEG);
  if (esc) m.scale.set(...esc);
  m.castShadow = true; m.receiveShadow = true;
  padre.add(m); return m;
}
function grupo(padre, nombre, pos = [0, 0, 0], rotY = 0, ficha = null) {
  const g = new THREE.Group(); g.name = nombre; g.position.set(...pos); g.rotation.y = rotY * DEG;
  if (ficha) g.userData.ficha = ficha; padre.add(g); return g;
}
const extru = (shape, d, curva = 16) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: curva });
function arcoShape(w, h) { const r = w / 2, s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.lineTo(-r, 0); return s; }
function arcoPath(w, h) { const r = w / 2, p = new THREE.Path(); p.moveTo(-r, 0); p.lineTo(-r, h - r); p.absarc(0, h - r, r, Math.PI, 0, true); p.lineTo(r, 0); p.lineTo(-r, 0); return p; }
function ventanaArco(padre, pos, rotY, w, h, marco = 0.012, vid = VIDRIO()) {
  const g = grupo(padre, 'ventana', pos, rotY);
  mk(g, G(`va${w},${h}`, () => extru(arcoShape(w, h), 0.006)), vid);
  mk(g, G(`vm${w},${h},${marco}`, () => { const s = arcoShape(w + 2 * marco, h + marco); s.holes.push(arcoPath(w, h)); return extru(s, 0.014); }), PIEDRA());
  return g;
}
function limb(padre, p1, p2, r, mat) {
  const d = new THREE.Vector3().subVectors(p2, p1), len = d.length();
  const m = mk(padre, new THREE.CapsuleGeometry(r, Math.max(0.001, len), 4, 12), mat);
  m.position.copy(p1).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}
function estrellaShape(r1, r2, n = 5) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return s; }
function brillo(padre, pos, tam, color = 0xffffff) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('brillo'), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.position.set(...pos); sp.scale.set(tam, tam, 1); sp.userData.base = tam; padre.add(sp); return sp;
}
/** Torno con pliegues (túnicas, ponchos, mantos). */
function torno(perfil, h, esc = 1, seg = 36, phiS = 0, phiL = Math.PI * 2, pliegues = 0, amp = 0) {
  const g = new THREE.LatheGeometry(perfil.map(([r, y]) => V2(r * h * esc, y * h)), seg, phiS, phiL);
  if (pliegues) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), phi = Math.atan2(x, z);
      const f = 1 + amp * Math.max(0, 1 - y / (h * 0.7)) * Math.sin(pliegues * phi);
      p.setXYZ(i, x * f, y, z * f);
    }
    g.computeVertexNormals();
  }
  return g;
}

// ======================================================================= Basílica (según fotos y maqueta de referencia)
function campanario(padre, y, r, h, n) {
  mk(padre, cil(r * 1.08, r * 1.08, 0.03, 24), PIEDRA(), [0, y, 0]);
  mk(padre, cil(r * 0.72, r * 0.72, h, 16), M('#2e2721', { r: 1 }), [0, y + h / 2, 0]);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; mk(padre, cil(r * 0.07, r * 0.07, h, 8), PIEDRA(), [Math.cos(a) * r, y + h / 2, Math.sin(a) * r]); }
  mk(padre, cil(r * 1.1, r * 1.1, 0.03, 24), PIEDRA(), [0, y + h + 0.015, 0]);
}
function cupula(padre, y, r, alto) {
  const d = mk(padre, esf(r, 32, 16, 0, Math.PI / 2), M('#e2c4a2', { map: tex('domo'), nm: tex('domo', [1, 1], 'normal', 4), r: 0.85 }), [0, y, 0]);
  d.scale.y = alto / r; return d;
}
function techoDosAguas(padre, ancho, alto, largo, pos, rotY = 0) {
  const s = new THREE.Shape([V2(-ancho / 2, 0), V2(ancho / 2, 0), V2(0, alto)]);
  return mk(padre, G(`tda${ancho},${alto},${largo}`, () => extru(s, largo)), TECHO(), pos, [0, rotY, 0]);
}
export function basilica(padre, pos, rotY) {
  const g = grupo(padre, 'Basilica', pos, rotY, 'basilica');
  const NC = 0.5, HC = 0.86, NA = 0.22, HA = 0.5, L = 1.5;     // nave central y naves laterales
  mk(g, caja(NC, HC, L), PIEDRA(L, HC), [0, HC / 2, -L / 2]);
  techoDosAguas(g, NC + 0.06, 0.24, L + 0.03, [0, HC, -L - 0.01]);
  mk(g, caja(NC + 0.05, 0.03, L), PIEDRA(), [0, HC, -L / 2]);
  for (const sx of [-1, 1]) {
    const xA = sx * (NC / 2 + NA / 2);
    mk(g, caja(NA, HA, L - 0.05), PIEDRA(L, HA), [xA, HA / 2, -L / 2 - 0.02]);
    const tl = mk(g, caja(NA + 0.06, 0.025, L - 0.02), TECHO([2, 6]), [xA, HA + 0.06, -L / 2 - 0.02], [0, 0, -sx * 22]);
    for (let i = 0; i < 6; i++) {
      const z = -0.22 - i * 0.2;
      ventanaArco(g, [sx * (NC / 2 + NA + 0.002), 0.12, z], sx * 90, 0.07, 0.22);
      mk(g, caja(0.03, HA, 0.035), PIEDRA(), [sx * (NC / 2 + NA + 0.012), HA / 2, z - 0.1]);
      ventanaArco(g, [sx * (NC / 2 + 0.002), HA + 0.12, z], sx * 90, 0.05, 0.14);      // claristorio
    }
  }
  // crucero con rosetones
  const CW = NC + 2 * NA + 0.4, CZ = -1.12, CD = 0.4;
  mk(g, caja(CW, HC, CD), PIEDRA(1, 1), [0, HC / 2, CZ]);
  techoDosAguas(g, CD + 0.04, 0.24, CW + 0.03, [-(CW + 0.03) / 2, HC, CZ], 90);
  for (const sx of [-1, 1]) {
    const x = sx * (CW / 2 + 0.004);
    mk(g, cil(0.1, 0.1, 0.01, 40), M('#2c3e66', { r: 0.15, m: 0.4 }), [x, 0.56, CZ], [0, 0, 90]);
    mk(g, toro(0.106, 0.015, 10, 40), PIEDRA(), [x, 0.56, CZ], [0, 90, 0]);
    for (let k = 0; k < 8; k++) mk(g, caja(0.006, 0.2, 0.008), PIEDRA(), [x + sx * 0.004, 0.56, CZ], [k * 22.5, 90, 0]);
    ventanaArco(g, [x, 0.12, CZ], sx * 90, 0.11, 0.26, 0.016, M('#3e2a1c', { r: 0.7 }));
    mk(g, G('frc', () => extru(new THREE.Shape([V2(-0.22, 0), V2(0.22, 0), V2(0, 0.26)]), 0.03)), PIEDRA(), [x - sx * 0.015, HC, CZ], [0, sx * 90, 0]);
  }
  // ábside semicircular
  mk(g, cil(0.25, 0.25, 0.62, 28, false), PIEDRA(1.5, 0.6), [0, 0.31, -L - 0.02]);
  const ab = mk(g, esf(0.26, 28, 10, 0, Math.PI / 2), TECHO([4, 2]), [0, 0.62, -L - 0.02]); ab.scale.y = 0.6;
  // fachada
  mk(g, G('hast', () => extru(new THREE.Shape([V2(-NC / 2, 0), V2(NC / 2, 0), V2(0, 0.26)]), 0.05)), PIEDRA(), [0, HC, -0.04]);
  for (const sx of [-1, 1]) {
    const xA = sx * (NC / 2 + NA / 2);
    ventanaArco(g, [xA, 0, 0.0], 0, 0.09, 0.2, 0.014, M('#3e2a1c', { r: 0.7 }));
    ventanaArco(g, [xA, 0.28, 0.0], 0, 0.05, 0.13);
    // torrecillas junto a la torre
    const t = grupo(g, 'torrecilla', [sx * (NC / 2 - 0.02), 0, 0.03]);
    mk(t, caja(0.1, 0.98, 0.1), PIEDRA(0.5, 2), [0, 0.49, 0]);
    mk(t, caja(0.12, 0.025, 0.12), PIEDRA(), [0, 0.98, 0]);
    campanario(t, 0.995, 0.042, 0.08, 6);
    cupula(t, 1.105, 0.048, 0.07);
    mk(t, esf(0.011, 10, 8), PIEDRA(), [0, 1.18, 0]);
    // esquinas de las naves laterales
    mk(g, caja(0.05, HA + 0.1, 0.05), PIEDRA(), [sx * (NC / 2 + NA - 0.02), (HA + 0.1) / 2, 0.0]);
    mk(g, cono(0.03, 0.08, 8), PIEDRA(), [sx * (NC / 2 + NA - 0.02), HA + 0.14, 0.0]);
  }
  // torre principal (alta y esbelta)
  const TT = grupo(g, 'Torre', [0, 0, 0.12]);
  const TW = 0.27, TH = 1.72;
  mk(TT, caja(TW, TH, TW), PIEDRA(1, 4), [0, TH / 2, 0]);
  for (const sx of [-1, 1]) mk(TT, caja(0.03, TH, 0.03), PIEDRA(), [sx * (TW / 2), TH / 2, TW / 2]);
  const P = grupo(TT, 'Portico', [0, 0, TW / 2]);
  mk(P, caja(0.32, 0.42, 0.09), PIEDRA(1, 1), [0, 0.21, 0.045]);
  ventanaArco(P, [0, 0, 0.092], 0, 0.14, 0.31, 0.02, M('#2a1c12', { r: 0.8 }));
  for (const sx of [-1, 1]) mk(P, cil(0.016, 0.016, 0.3, 12), PIEDRA(), [sx * 0.095, 0.15, 0.11]);
  mk(P, G('fport', () => extru(new THREE.Shape([V2(-0.18, 0), V2(0.18, 0), V2(0, 0.11)]), 0.11)), PIEDRA(), [0, 0.42, 0.0]);
  ventanaArco(TT, [0, 0.62, TW / 2 + 0.002], 0, 0.09, 0.27, 0.015, M('#5d7fa8', { r: 0.2, m: 0.2 }));
  const ma = grupo(TT, 'Imagen', [0, 0.65, TW / 2 + 0.012]);
  mk(ma, G('imgMA', () => new THREE.LatheGeometry([V2(0, 0), V2(0.024, 0), V2(0.018, 0.12), V2(0.011, 0.16), V2(0, 0.17)], 16)), M('#f1ede4', { r: 0.4 }));
  mk(ma, esf(0.012, 12, 8), M('#f1ede4', { r: 0.4 }), [0, 0.18, 0]);
  for (const ry of [90, -90, 180]) { const c = grupo(TT, 'cara', [0, 0, 0], ry); for (const sx of [-1, 1]) ventanaArco(c, [sx * 0.042, 0.66, TW / 2 + 0.002], 0, 0.045, 0.4, 0.01); }
  for (const ry of [0, 90, -90, 180]) { const c = grupo(TT, 'reloj', [0, 0, 0], ry);
    mk(c, cil(0.062, 0.062, 0.012, 32), M('#ffffff', { map: tex('reloj'), r: 0.5 }), [0, 1.5, TW / 2 + 0.006], [90, 0, 0]);
    mk(c, toro(0.066, 0.008, 8, 32), PIEDRA(), [0, 1.5, TW / 2 + 0.01]); }
  mk(TT, caja(TW + 0.04, 0.03, TW + 0.04), PIEDRA(), [0, 1.33, 0]);
  mk(TT, caja(TW + 0.06, 0.04, TW + 0.06), PIEDRA(), [0, TH + 0.02, 0]);
  mk(TT, cil(0.14, 0.16, 0.08, 8), PIEDRA(), [0, TH + 0.08, 0]);
  campanario(TT, TH + 0.12, 0.12, 0.22, 12);
  cupula(TT, TH + 0.375, 0.13, 0.21);
  mk(TT, cil(0.02, 0.024, 0.06, 12), PIEDRA(), [0, TH + 0.61, 0]);
  mk(TT, esf(0.022, 12, 8), PIEDRA(), [0, TH + 0.65, 0]);
  mk(TT, caja(0.012, 0.12, 0.012), HIERRO(), [0, TH + 0.73, 0]);
  mk(TT, caja(0.06, 0.012, 0.012), HIERRO(), [0, TH + 0.755, 0]);
  return g;
}
export function colegio(padre, pos, rotY, largo = 1.6) {
  const g = grupo(padre, 'Colegio', pos, rotY, 'colegio');
  mk(g, caja(largo, 0.5, 0.42), M('#ffffff', { map: tex('colegio', [largo / 0.8, 1]), nm: tex('colegio', [largo / 0.8, 1], 'normal', 2), r: 0.9 }), [0, 0.25, 0]);
  mk(g, caja(largo + 0.02, 0.03, 0.45), M('#8f7658', { r: 0.9 }), [0, 0.51, 0]);
  mk(g, caja(0.16, 0.56, 0.44), M('#a58b6c', { r: 0.9 }), [largo * 0.18, 0.28, 0.005]);
  return g;
}

// ======================================================================= figuras (imaginería)
const PERFIL_TUNICA = [[0, 0], [0.2, 0], [0.215, 0.03], [0.18, 0.3], [0.145, 0.55], [0.15, 0.7], [0.165, 0.77], [0.12, 0.83], [0.05, 0.855], [0, 0.86]];
const PERFIL_POLLERA = [[0, 0], [0.27, 0], [0.28, 0.04], [0.25, 0.2], [0.27, 0.22], [0.22, 0.4], [0.24, 0.42], [0.16, 0.52], [0.14, 0.6], [0.15, 0.7], [0.165, 0.77], [0.12, 0.83], [0.05, 0.855], [0, 0.86]];
const PERFIL_PONCHO = [[0.06, 0.86], [0.12, 0.84], [0.24, 0.72], [0.29, 0.55], [0.28, 0.5]];

export function figura(padre, nombre, pos, rotY, o, ficha) {
  const h = o.h || 0.5, k = o.arrodillada ? 0.7 : 1;
  const g = grupo(padre, nombre, pos, rotY, ficha);
  const cuerpo = grupo(g, 'cuerpo'); cuerpo.scale.y = k;
  const tun = typeof o.tunica === 'object' ? o.tunica : M(o.tunica || '#7a5230', { r: 0.75 });
  mk(cuerpo, G(`tun${h},${o.pollera},${o.arrodillada}`, () => torno(o.pollera ? PERFIL_POLLERA : PERFIL_TUNICA, h, o.arrodillada ? 1.15 : 1, 40, 0, Math.PI * 2, o.pollera ? 18 : 12, o.pollera ? 0.05 : 0.06)), tun);
  if (o.pollera) for (const [yy, cc] of [[0.2, '#ffba08'], [0.4, '#d00000']]) mk(cuerpo, toro(h * 0.255, h * 0.012, 6, 40), M(cc, { r: 0.7 }), [0, h * yy + 0.003, 0], [90, 0, 0]);
  if (o.cinto) mk(cuerpo, toro(h * 0.148, h * 0.012, 6, 28), M(o.cinto, { r: 0.6 }), [0, h * 0.56, 0], [90, 0, 0]);
  if (o.manto) {
    const mm = mk(cuerpo, G(`man${h}`, () => torno(PERFIL_TUNICA.slice(1, 8), h, 1.12, 36, Math.PI * 0.12, Math.PI * 1.76, 10, 0.05)), M(o.manto, { r: 0.7, side: THREE.DoubleSide }));
    mm.position.y = h * 0.02;
  }
  if (o.poncho !== undefined) mk(cuerpo, G(`pon${h}`, () => torno(PERFIL_PONCHO, h, 1, 36, 0, Math.PI * 2, 8, 0.05)), TELA(o.poncho, [4, 1]));
  if (o.lliclla !== undefined) mk(cuerpo, cono(h * 0.22, h * 0.22, 32, true), TELA(o.lliclla, [4, 1]), [0, h * 0.73, 0]);
  if (o.ribete) mk(cuerpo, toro(h * 0.205, h * 0.01, 6, 36), ORO(), [0, h * 0.02, 0], [90, 0, 0]);
  // cabeza con rostro
  const yC = h * 0.86 * k + h * 0.07;
  const cab = grupo(g, 'cabeza', [0, yC, 0]);
  mk(cab, esf(h * 0.075, 28, 20), PIEL(), [0, 0, 0], [0, 0, 0], [1, 1.12, 1]);
  mk(cab, esf(h * 0.016, 10, 8), PIEL(), [0, -h * 0.006, h * 0.075]);
  for (const sx of [-1, 1]) {
    mk(cab, esf(h * 0.012, 10, 8), M('#f4efe6', { r: 0.3 }), [sx * h * 0.026, h * 0.014, h * 0.066]);
    mk(cab, esf(h * 0.007, 8, 6), M('#1a1210', { r: 0.2 }), [sx * h * 0.026, h * 0.014, h * 0.076]);
    mk(cab, caja(h * 0.024, h * 0.005, h * 0.006), M(o.cabello || '#2a1d14', { r: 0.9 }), [sx * h * 0.027, h * 0.032, h * 0.071], [0, 0, -sx * 8]);
    mk(cab, esf(h * 0.016, 10, 8), PIEL(), [sx * h * 0.074, h * 0.0, 0], [0, 0, 0], [0.5, 1, 0.8]);
  }
  mk(cab, toro(h * 0.014, h * 0.0035, 6, 12, Math.PI), M('#8a3b32', { r: 0.6 }), [0, -h * 0.032, h * 0.07], [0, 0, 180]);
  if (o.cabello) {
    mk(cab, esf(h * 0.08, 28, 14, 0, Math.PI * 0.55), M(o.cabello, { r: 0.9 }), [0, h * 0.008, -h * 0.008], [-20, 0, 0]);
    if (o.melena) mk(cab, esf(h * 0.078, 20, 12), M(o.cabello, { r: 0.9 }), [0, -h * 0.03, -h * 0.03], [0, 0, 0], [1, 1.2, 0.8]);
  }
  if (o.barba) mk(cab, esf(h * 0.06, 18, 12), M(o.barba, { r: 0.95 }), [0, -h * 0.062, h * 0.022], [0, 0, 0], [1, 1.1, 0.8]);
  if (o.velo) {
    mk(cab, esf(h * 0.092, 28, 16, 0, Math.PI * 0.62), M(o.velo, { r: 0.7, side: THREE.DoubleSide }), [0, h * 0.005, -h * 0.012], [-14, 0, 0]);
    mk(cab, G(`velo${h}`, () => new THREE.CylinderGeometry(h * 0.085, h * 0.12, h * 0.09, 28, 1, true, Math.PI * 0.35, Math.PI * 1.3)), M(o.velo, { r: 0.7, side: THREE.DoubleSide }), [0, -h * 0.07, -h * 0.02]);
  }
  if (o.tocado === 'chullo') {
    const cm = TELA(o.chulloSeed || 1, [3, 1]);
    mk(cab, cono(h * 0.084, h * 0.15, 28), cm, [0, h * 0.075, 0]);
    for (const sx of [-1, 1]) mk(cab, caja(h * 0.02, h * 0.09, h * 0.04), cm, [sx * h * 0.075, -h * 0.03, 0]);
    mk(cab, esf(h * 0.022, 10, 8), M('#d00000', { r: 0.9 }), [0, h * 0.155, 0]);
  } else if (o.tocado === 'montera') {
    const cMon = M(o.colorMontera || '#1d1d1f', { r: 0.6 });
    mk(cab, cil(h * 0.17, h * 0.17, h * 0.014, 36), cMon, [0, h * 0.06, 0]);
    mk(cab, cil(h * 0.171, h * 0.171, h * 0.006, 36), TELA(3, [6, 1]), [0, h * 0.052, 0]);
    mk(cab, cil(h * 0.07, h * 0.08, h * 0.05, 24), cMon, [0, h * 0.09, 0]);
  } else if (o.tocado === 'sombrero') {
    const cS = M(o.colorMontera || '#e9dcc0', { r: 0.8 });
    mk(cab, cil(h * 0.15, h * 0.15, h * 0.01, 36), cS, [0, h * 0.06, 0]);
    mk(cab, cil(h * 0.075, h * 0.085, h * 0.08, 24), cS, [0, h * 0.1, 0]);
    mk(cab, cil(h * 0.087, h * 0.087, h * 0.015, 24), M('#1d1d1f', { r: 0.6 }), [0, h * 0.075, 0]);
  } else if (o.tocado === 'corona') {
    mk(cab, cil(h * 0.075, h * 0.07, h * 0.05, 28, true), ORO(), [0, h * 0.09, 0]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; mk(cab, cono(h * 0.012, h * 0.04, 6), ORO(), [Math.cos(a) * h * 0.073, h * 0.13, Math.sin(a) * h * 0.073]); }
    mk(cab, esf(h * 0.01, 8, 6), M('#c1121f', { r: 0.15, m: 0.3 }), [0, h * 0.09, h * 0.076]);
  } else if (o.tocado === 'aureola') {
    mk(cab, toro(h * 0.1, h * 0.008, 8, 36), ORO(), [0, h * 0.04, -h * 0.07]);
  }
  // brazos
  const tm = o.manto ? M(o.manto, { r: 0.7 }) : (o.poncho !== undefined ? TELA(o.poncho, [2, 1]) : tun);
  const yH = h * 0.77 * k, manos = o.manos || 'delante';
  const brazos = [];
  for (const sx of [-1, 1]) {
    const ba = grupo(g, 'brazo', [sx * h * 0.14, yH, 0]);
    let mano;
    if (manos === 'oracion') mano = V(-sx * h * 0.128, -h * 0.17, h * 0.12);
    else if (manos === 'abiertas') mano = V(sx * h * 0.06, -h * 0.2, h * 0.12);
    else if (manos === 'flauta') mano = V(-sx * h * 0.12 + (sx > 0 ? h * 0.03 : 0), h * 0.06, h * 0.12);
    else mano = V(-sx * h * 0.07, -h * 0.24, h * 0.13);
    const codo = V(sx * h * 0.03, -h * 0.18, h * 0.04);
    limb(ba, V(0, 0, 0), codo, h * 0.038, tm); limb(ba, codo, mano, h * 0.034, tm);
    mk(ba, esf(h * 0.03, 14, 10), PIEL(), [mano.x, mano.y, mano.z + h * 0.01]);
    brazos.push(ba);
  }
  g.userData.brazos = brazos; g.userData.cabeza = cab;
  // objetos
  const yM = yH - h * 0.22;
  if (o.lleva === 'cayado') { mk(g, cil(h * 0.012, h * 0.012, h * 1.05, 8), M('#ffffff', { ...T('madera', [1, 2]) }), [h * 0.12, h * 0.5, h * 0.15]); mk(g, toro(h * 0.04, h * 0.012, 6, 12, Math.PI), M('#5a3a1e'), [h * 0.08, h * 1.02, h * 0.15]); }
  if (o.lleva === 'cordero') { const c = grupo(g, 'cordero', [0, yM + h * 0.02, h * 0.17]); mk(c, esf(h * 0.08, 20, 14), LANA('#f4f1e8'), [0, 0, 0], [0, 0, 0], [1.4, 0.9, 0.9]); mk(c, esf(h * 0.04, 14, 10), M('#2b2b2b'), [h * 0.12, h * 0.02, 0]); }
  if (o.lleva === 'cofre') { mk(g, caja(h * 0.12, h * 0.08, h * 0.08), ORO(), [0, yM + h * 0.03, h * 0.18]); mk(g, esf(h * 0.02, 8, 6), M('#c1121f', { r: 0.2 }), [0, yM + h * 0.08, h * 0.18]); }
  if (o.lleva === 'vasija') mk(g, G(`vas${h}`, () => new THREE.LatheGeometry([V2(0, 0), V2(0.05, 0.01), V2(0.06, 0.06), V2(0.03, 0.12), V2(0.035, 0.15), V2(0, 0.15)].map(p => p.multiplyScalar(h)), 24)), ORO(), [0, yM - h * 0.02, h * 0.18]);
  if (o.lleva === 'canasta') { mk(g, cil(h * 0.09, h * 0.07, h * 0.07, 24), M('#ffffff', { ...T('ichu', [2, 1]), r: 1 }), [h * 0.1, yM, h * 0.16]); for (let i = 0; i < 5; i++) mk(g, esf(h * 0.025, 10, 8), M(['#d00000', '#ffba08', '#f48c06', '#7b2cbf', '#2d6a4f'][i]), [h * 0.1 + (i - 2) * h * 0.03, yM + h * 0.045, h * 0.16]); }
  if (o.lleva === 'pelota') g.userData.pelota = mk(g, esf(h * 0.06, 18, 12), M('#f5f5f5', { r: 0.5 }), [h * 0.05, h * 0.06, h * 0.32]);
  if (manos === 'flauta') mk(cab, cil(h * 0.008, h * 0.008, h * 0.2, 8), M('#c9a66b', { r: 0.6 }), [h * 0.02, -h * 0.05, h * 0.13], [70, 0, 15]);
  return g;
}

function nino(padre, pos) {
  const g = grupo(padre, 'NinoJesus', pos, 0, 'nino');
  const md = M('#ffffff', { ...T('madera', [2, 1]) });
  mk(g, caja(0.26, 0.09, 0.14), md, [0, 0.045, 0]);
  for (const sx of [-1, 1]) mk(g, caja(0.03, 0.14, 0.15), md, [sx * 0.12, 0.07, 0], [0, 0, sx * 12]);
  mk(g, caja(0.24, 0.025, 0.13), M('#ffffff', { ...T('ichu', [1, 1]), r: 1 }), [0, 0.1, 0]);
  mk(g, new THREE.CapsuleGeometry(0.032, 0.1, 8, 20), M('#f6f2e8', { r: 0.6 }), [0.015, 0.135, 0], [0, 0, 90]);
  mk(g, esf(0.03, 24, 16), PIEL(), [-0.07, 0.14, 0]);
  mk(g, toro(0.045, 0.004, 8, 36), ORO(), [-0.075, 0.145, -0.02], [0, 90, 0]);
  g.userData.luz = brillo(g, [-0.07, 0.15, 0.02], 0.35, 0xfff1c0);
  return g;
}

export function camelido(padre, nombre, pos, rotY, a, o = {}) {
  const g = grupo(padre, nombre, pos, rotY, 'camelidos');
  const lana = LANA(o.color || '#efe8da'), alpaca = !!o.alpaca;
  mk(g, esf(0.5, 28, 18), lana, [0, a * 0.56, 0], [0, 0, 0], alpaca ? [a * 0.27, a * 0.26, a * 0.38] : [a * 0.22, a * 0.22, a * 0.44]);
  const patas = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const pp = grupo(g, 'pata', [sx * a * 0.07, a * 0.45, sz * a * 0.14]); limb(pp, V(0, 0, 0), V(0, -a * 0.41, sz * a * 0.01), a * (alpaca ? 0.035 : 0.028), lana); patas.push(pp); }
  const cuello = grupo(g, 'cuello', [0, a * 0.62, a * 0.15]);
  const c1 = V(0, a * (alpaca ? 0.28 : 0.38), a * 0.09);
  limb(cuello, V(0, 0, 0), c1, a * (alpaca ? 0.06 : 0.05), lana);
  mk(cuello, esf(0.5, 24, 16), lana, [0, c1.y + a * 0.05, c1.z + a * 0.03], [0, 0, 0], [a * 0.1, a * 0.1, a * 0.15]);
  mk(cuello, esf(0.5, 16, 10), M(o.hocico || '#6b5446', { r: 0.9 }), [0, c1.y + a * 0.03, c1.z + a * 0.1], [0, 0, 0], [a * 0.06, a * 0.05, a * 0.07]);
  for (const sx of [-1, 1]) mk(cuello, esf(a * 0.012, 8, 6), M('#151010', { r: 0.2 }), [sx * a * 0.045, c1.y + a * 0.07, c1.z + a * 0.06]);
  if (alpaca) mk(cuello, esf(a * 0.06, 16, 10), lana, [0, c1.y + a * 0.1, c1.z + a * 0.02]);
  for (const sx of [-1, 1]) {
    mk(cuello, cono(a * 0.022, a * 0.1, 10), lana, [sx * a * 0.04, c1.y + a * 0.13, c1.z], [0, 0, -sx * 12]);
    if (o.borlas !== false) mk(cuello, esf(a * 0.028, 10, 8), M(['#d00000', '#e85d9e'][sx < 0 ? 0 : 1], { r: 0.9 }), [sx * a * 0.05, c1.y + a * 0.19, c1.z]);
  }
  mk(g, esf(a * 0.05, 12, 8), lana, [0, a * 0.62, -a * 0.22]);
  if (o.manta !== false) {
    const mt = TELA(o.manta || 0, [2, 1]);
    mk(g, caja(a * 0.25, a * 0.012, a * 0.24), mt, [0, a * 0.68, -a * 0.02]);
    for (const sx of [-1, 1]) mk(g, caja(a * 0.012, a * 0.14, a * 0.24), mt, [sx * a * 0.125, a * 0.62, -a * 0.02], [0, 0, sx * 12]);
    for (let i = 0; i < 6; i++) mk(g, esf(a * 0.022, 8, 6), M(['#d00000', '#ffba08', '#0b6e4f', '#1c3b8c', '#e85d04', '#e85d9e'][i], { r: 0.9 }), [Math.cos(i / 5 * Math.PI) * a * 0.07, a * 0.72 + Math.sin(i / 5 * Math.PI) * a * 0.03, a * 0.17]);
  }
  g.userData.cuello = cuello; g.userData.patas = patas;
  return g;
}

function angel(padre, pos, rotY, h = 0.3) {
  const g = figura(padre, 'Angel', pos, rotY, { h, tunica: M('#f7f3ea', { r: 0.6 }), ribete: true, cabello: '#d9a441', manos: 'abiertas', tocado: 'aureola' }, 'angel');
  const ala = new THREE.Shape(); ala.moveTo(0, 0); ala.bezierCurveTo(0.12, 0.1, 0.32, 0.28, 0.36, 0.5); ala.bezierCurveTo(0.24, 0.42, 0.14, 0.3, 0.02, 0.22); ala.lineTo(0, 0);
  const alas = [];
  for (const sx of [-1, 1]) {
    const piv = grupo(g, 'alaPiv', [sx * h * 0.06, h * 0.6, -h * 0.08]);
    const w = mk(piv, G('ala', () => extru(ala, 0.012)), M('#ffffff', { r: 0.5, side: THREE.DoubleSide }), [0, 0, 0], [0, sx > 0 ? -25 : 205, 0]);
    w.scale.setScalar(h / 0.75); alas.push({ piv, sx });
  }
  mk(g, new THREE.PlaneGeometry(h * 1.4, h * 0.26), M('#ffffff', { map: tex('pancarta'), r: 0.7, side: THREE.DoubleSide }), [0, -h * 0.12, h * 0.05]);
  g.userData.alas = alas;
  return g;
}
function estrella(padre, pos, tam = 0.13) {
  const g = grupo(padre, 'Estrella', pos, 0, 'estrella');
  mk(g, extru(estrellaShape(tam, tam * 0.42), tam * 0.18), M('#f5c542', { r: 0.2, m: 1, em: '#ffcc33', emI: 0.6 }), [0, 0, -tam * 0.09]);
  g.userData.brillo = brillo(g, [0, 0, 0.02], tam * 7, 0xffe7a3);
  return g;
}
function vela(padre, pos, alto = 0.12) {
  const g = grupo(padre, 'vela', pos);
  mk(g, cil(0.015, 0.015, alto, 14), M('#f7f1e0', { r: 0.6 }), [0, alto / 2, 0]);
  const llama = mk(g, esf(0.008, 8, 6), M('#ffb703', { em: '#ffb703', emI: 3 }), [0, alto + 0.012, 0], [0, 0, 0], [1, 1.8, 1]);
  llama.castShadow = false;
  return brillo(g, [0, alto + 0.015, 0], 0.12, 0xffc46b);
}
function florero(padre, pos, tam = 0.2) {
  const g = grupo(padre, 'florero', pos);
  mk(g, G(`flr${tam}`, () => new THREE.LatheGeometry([V2(0, 0), V2(0.05, 0), V2(0.06, 0.05), V2(0.035, 0.12), V2(0.05, 0.16), V2(0, 0.16)].map(p => p.multiplyScalar(tam / 0.18)), 24)), ORO());
  const R = rng(Math.floor(pos[0] * 1000 + pos[2] * 77));
  for (let i = 0; i < 14; i++) mk(g, esf(tam * 0.09, 10, 8), M(['#d00000', '#ffffff', '#e85d9e', '#ffba08', '#9d0208'][i % 5], { r: 0.8 }), [(R() - 0.5) * tam * 0.6, tam + R() * tam * 0.5, (R() - 0.5) * tam * 0.6]);
}

// ======================================================================= paisaje andino
function montana(padre, pos, radio, alto, seed, nieve = true) {
  const R = rng(seed);
  const geo = new THREE.ConeGeometry(radio, alto, 48, 18, true);
  geo.translate(0, alto / 2, 0);
  const p = geo.attributes.position, col = [];
  const cPasto = new THREE.Color('#6b7a3a'), cRoca = new THREE.Color('#7a6e60'), cNieve = new THREE.Color('#f4f6f8');
  const ruidoAng = Array.from({ length: 8 }, () => R() * Math.PI * 2);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = y / alto, ang = Math.atan2(z, x);
    let n = 0; for (let k = 0; k < 8; k++) n += Math.sin(ang * (k + 2) + ruidoAng[k]) * (0.06 / (k + 1)) + Math.sin(t * (k + 3) * 4 + ruidoAng[k]) * 0.02;
    const f = 1 + n * (0.4 + t);
    if (t < 0.999) { x *= f; z *= f; }
    y *= 1 + n * 0.25 * t;
    p.setXYZ(i, x, Math.max(0, y), z);
    const c = new THREE.Color();
    if (nieve && t > 0.72 + n * 0.8) c.copy(cNieve); else if (t > 0.3 + n) c.copy(cRoca); else c.copy(cPasto).lerp(cRoca, t * 1.5);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return mk(padre, geo, M('#ffffff', { nm: tex('roca', [6, 3], 'normal', 5), r: 0.95, vc: true }), pos);
}
function andenes(padre, pos, radio, niveles) {
  const g = grupo(padre, 'Andenes', pos, 0, 'montanas');
  for (let i = 0; i < niveles; i++) {
    const r = radio * (1 - i / (niveles + 0.6)), y = i * 0.075;
    mk(g, cil(r, r, 0.075, 40), M('#ffffff', { ...T('piedra', [12, 1], 4), r: 0.95 }), [0, y + 0.0375, 0]);
    mk(g, cil(r - 0.012, r - 0.012, 0.01, 40), M('#ffffff', { ...T('tierra', [3, 3], 3), r: 1 }), [0, y + 0.078, 0]);
  }
  return g;
}
function molle(padre, pos, alto, seed) {
  const g = grupo(padre, 'Molle', pos, 0, 'arboles'), R = rng(seed);
  const pts = [V(0, 0, 0), V(0.03, alto * 0.3, 0.01), V(-0.02, alto * 0.55, 0.03), V(0.02, alto * 0.7, 0)];
  mk(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, alto * 0.035, 10), M('#ffffff', { ...T('corteza', [1, 2], 5), r: 1 }));
  const hj = M('#ffffff', { ...T('hojas', [3, 3], 4), r: 0.9 });
  for (let i = 0; i < 9; i++) {
    const a = R() * Math.PI * 2, d = R() * alto * 0.28;
    const c = mk(g, esf(alto * (0.16 + R() * 0.08), 20, 14), hj, [Math.cos(a) * d, alto * (0.72 + R() * 0.18), Math.sin(a) * d], [0, R() * 360, 0], [1, 0.7 + R() * 0.5, 1]);
  }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mk(g, esf(alto * 0.09, 14, 10), hj, [Math.cos(a) * alto * 0.3, alto * 0.58, Math.sin(a) * alto * 0.3], [0, 0, 0], [0.7, 1.8, 0.7]); }   // ramas colgantes
  return g;
}
function quenua(padre, pos, alto, seed) {
  const g = grupo(padre, 'Quenua', pos, 0, 'arboles'), R = rng(seed);
  const tronco = M('#d08860', { map: tex('corteza', [1, 2]), nm: tex('corteza', [1, 2], 'normal', 5), r: 1 });
  for (let b = 0; b < 3; b++) {
    const pts = [V(0, 0, 0)]; let x = 0, z = 0;
    for (let i = 1; i <= 5; i++) { x += (R() - 0.5) * alto * 0.14; z += (R() - 0.5) * alto * 0.14; pts.push(V(x, alto * 0.7 * i / 5, z)); }
    mk(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, alto * 0.025, 8), tronco);
    for (let i = 0; i < 4; i++) mk(g, esf(alto * (0.09 + R() * 0.05), 16, 12), M('#ffffff', { ...T('hojas', [2, 2], 4), r: 0.9 }), [x + (R() - 0.5) * alto * 0.15, alto * (0.7 + R() * 0.15), z + (R() - 0.5) * alto * 0.15], [0, 0, 0], [1, 0.7, 1]);
  }
  return g;
}
function retama(padre, pos, tam, seed) {
  const g = grupo(padre, 'Retama', pos, 0, 'retama'), R = rng(seed);
  for (let i = 0; i < 7; i++) mk(g, esf(tam * (0.25 + R() * 0.15), 14, 10), M('#ffffff', { ...T('hojas', [2, 2], 3), r: 0.9 }), [(R() - 0.5) * tam * 0.6, tam * (0.2 + R() * 0.3), (R() - 0.5) * tam * 0.6]);
  for (let i = 0; i < 30; i++) mk(g, esf(tam * 0.05, 6, 5), M('#f9c80e', { r: 0.7 }), [(R() - 0.5) * tam * 0.9, tam * (0.25 + R() * 0.5), (R() - 0.5) * tam * 0.9]);
  return g;
}
function matasIchu(padre, centro, radio, n, seed) {
  const R = rng(seed), mt = M('#ffffff', { ...T('ichu', [1, 1], 3), r: 1 });
  for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * radio; const s = 0.05 + R() * 0.05;
    mk(padre, cono(s, s * 2.2, 10), mt, [centro[0] + Math.cos(a) * d, s * 1.1, centro[1] + Math.sin(a) * d], [(R() - 0.5) * 20, 0, (R() - 0.5) * 20]); }
}
function parche(padre, clave, centro, ancho, largo, rep, y = 0.002) {
  const m = mk(padre, G(`par${ancho},${largo}`, () => new THREE.PlaneGeometry(ancho, largo).rotateX(-Math.PI / 2)),
    M('#ffffff', { map: tex(clave, rep), nm: tex(clave, rep, 'normal', 3), r: 0.97, alphaMap: tex('borde', [1, 1], 'alpha') }), [centro[0], y, centro[1]]);
  m.castShadow = false; m.renderOrder = -2; return m;
}

// ======================================================================= portal y grupos
function portalAndino(padre, pos) {
  const g = grupo(padre, 'PortalAndino', pos, 0, 'portal');
  const md = M('#ffffff', { ...T('madera', [1, 3], 4) });
  for (const [x, z] of [[-0.62, 0.36], [0.62, 0.36], [-0.62, -0.32], [0.62, -0.32]]) mk(g, cil(0.035, 0.042, 1.02, 12), md, [x, 0.51, z]);
  mk(g, caja(1.32, 0.06, 0.06), md, [0, 1.0, 0.36]); mk(g, caja(1.32, 0.06, 0.06), md, [0, 1.0, -0.32]);
  mk(g, caja(1.3, 0.56, 0.09), M('#ffffff', { ...T('adobe', [3, 2], 4) }), [0, 0.28, -0.36]);
  for (const sx of [-1, 1]) mk(g, caja(0.09, 0.4, 0.66), M('#ffffff', { ...T('adobe', [2, 1], 4) }), [sx * 0.66, 0.2, 0.0]);
  const ich = M('#ffffff', { ...T('ichu', [3, 1], 5), r: 1 });
  for (const sz of [1, -1]) mk(g, caja(1.5, 0.09, 0.56), ich, [0, 1.16, sz * 0.24], [sz * 30, 0, 0]);
  mk(g, cil(0.055, 0.055, 1.5, 12), ich, [0, 1.3, 0], [0, 0, 90]);
  const R = rng(77);            // flecos de ichu en el alero
  for (let i = 0; i < 40; i++) mk(g, cono(0.025, 0.09, 6), ich, [-0.74 + i * 0.038, 0.985 + R() * 0.01, 0.48], [180 + (R() - 0.5) * 16, 0, (R() - 0.5) * 16]);
  mk(g, caja(1.24, 0.02, 0.62), M('#ffffff', { ...T('ichu', [3, 2], 4), r: 1 }), [0, 0.01, 0.02]);
  for (let i = 0; i <= 22; i++) { const x = -0.62 + i * (1.24 / 22), y = 0.95 - Math.sin(i / 22 * Math.PI) * 0.06;
    mk(g, esf(0.026, 12, 10), M(['#d00000', '#ffba08', '#ffffff', '#e85d9e', '#f48c06'][i % 5], { r: 0.8 }), [x, y, 0.4]); }
  return g;
}
function sagradaFamilia(padre) {
  const g = grupo(padre, 'SagradaFamilia', [0, 0.02, 0]);
  const n = nino(g, [0, 0, 0.02]);
  const maria = figura(g, 'Maria', [-0.26, 0, 0.0], 30, { h: 0.5, tunica: M('#e9dcc9', { r: 0.7 }), manto: '#2a5caa', velo: '#2a5caa', cabello: '#3a2416', manos: 'oracion', arrodillada: true }, 'maria');
  figura(g, 'Jose', [0.27, 0, -0.02], -28, { h: 0.56, tunica: M('#7a5230', { r: 0.75 }), manto: '#b5651d', cabello: '#5b4636', barba: '#5b4636', lleva: 'cayado', manos: 'delante' }, 'jose');
  return { n, maria };
}
const PASTOR = (seed, extra = {}) => ({ h: 0.5, tunica: M(['#3b2f2a', '#2f3b2a', '#4a3a2a', '#2a2f3b', '#3b2a2f'][seed % 5], { r: 0.8 }), poncho: seed % 5, tocado: 'chullo', chulloSeed: (seed + 1) % 5, cabello: '#1d1410', manos: 'delante', ...extra });

// ======================================================================= escena completa
/**
 * @param {{ra?: boolean}} o  ra=true: sin piso gigante (bases con bordes suaves para el piso real)
 * @returns {{ raiz, anim, fichas }}
 */
export function crearEscena(o = {}) {
  prepararTexturas();
  const raiz = new THREE.Group(); raiz.name = 'PesebrePeru';
  const anim = { caminantes: [], cuellos: [], velas: [], extra: [] };

  // suelo
  if (!o.ra) {
    const s = mk(raiz, new THREE.CircleGeometry(7, 72).rotateX(-Math.PI / 2), M('#ffffff', { map: tex('adoquin', [28, 28]), nm: tex('adoquin', [28, 28], 'normal', 3), r: 0.95 }));
    s.castShadow = false;
  }
  parche(raiz, 'adoquin', [0.4, -0.6], 4.2, 3.4, [10, 8], 0.003);
  parche(raiz, 'tierra', [-1.9, -1.2], 2.0, 2.4, [3, 3], 0.005);
  parche(raiz, 'tierra', [2.1, 0.4], 1.6, 2.2, [3, 3], 0.005);
  parche(raiz, 'tierra', [0, -2.85], 6.0, 1.4, [8, 2], 0.004);

  // fondo: montañas, basílica y colegio
  const fondo = grupo(raiz, 'Fondo');
  const montes = grupo(fondo, 'Andes', [0, 0, 0], 0, 'montanas');
  [[-2.3, -3.0, 0.9, 1.5, 1], [-1.0, -3.25, 1.1, 1.95, 2], [0.5, -3.3, 0.9, 1.65, 3], [1.8, -3.1, 1.0, 1.85, 4], [2.9, -2.6, 0.7, 1.2, 5], [-3.0, -2.2, 0.7, 1.0, 6]]
    .forEach(([x, z, r, h, s]) => montana(montes, [x, 0, z], r, h, s, h > 1.3));
  andenes(fondo, [-2.0, 0, -1.35], 0.8, 5);
  basilica(fondo, [1.2, 0, -1.25], -25);
  colegio(fondo, [-0.05, 0, -2.05], -25, 1.6);
  for (let i = 0; i < 24; i++) mk(fondo, cil(0.006, 0.006, 0.2, 6), HIERRO(), [0.55 + i * 0.044 * Math.cos(25 * DEG), 0.1, -0.95 + i * 0.044 * Math.sin(25 * DEG)]);

  // vegetación
  molle(raiz, [-1.25, 0, -0.75], 0.95, 1); molle(raiz, [2.5, 0, 0.0], 1.05, 2);
  quenua(raiz, [-2.35, 0, 0.15], 0.8, 3); quenua(raiz, [2.5, 0, -1.3], 0.75, 4); quenua(raiz, [-2.6, 0, -2.0], 0.7, 5);
  [[-0.95, -0.15, 0.32, 1], [0.95, -0.25, 0.28, 2], [-2.1, 0.75, 0.3, 3], [2.3, 1.3, 0.3, 4], [-2.25, -0.75, 0.28, 5], [2.45, 0.85, 0.26, 6]]
    .forEach(([x, z, t, s]) => retama(raiz, [x, 0, z], t, s));
  matasIchu(raiz, [-1.9, -1.0], 0.9, 18, 1); matasIchu(raiz, [2.1, 0.5], 0.7, 14, 2); matasIchu(raiz, [0, -2.7], 2.4, 26, 3);

  // portal y Natividad
  const portal = portalAndino(raiz, [0, 0, 0]);
  const { n } = sagradaFamilia(portal);
  anim.nino = n;
  camelido(portal, 'Llama', [-0.46, 0, 0.12], 40, 0.62, { manta: 0 });
  camelido(portal, 'Alpaca', [0.47, 0, -0.1], -50, 0.48, { alpaca: true, color: '#8a6a4f', manta: 1 });
  anim.estrella = estrella(portal, [0, 1.8, 0.1]);
  anim.angel = angel(portal, [0, 1.05, 0.62], 0, 0.3);
  anim.angel.userData.y0 = 1.05;
  mk(raiz, new THREE.PlaneGeometry(0.75, 1.4).rotateX(-Math.PI / 2), M('#ffffff', { map: tex('alfombra', [1, 1.4]), nm: tex('alfombra', [1, 1.4], 'normal', 2), r: 1 }), [0, 0.006, 1.15]).userData.ficha = 'alfombra';
  for (const x of [-0.42, 0.42]) florero(raiz, [x, 0, 0.62], 0.2);
  for (const [x, z] of [[-0.28, 0.5], [0.28, 0.5], [-0.5, 0.75], [0.5, 0.75]]) anim.velas.push(vela(raiz, [x, 0, z], 0.12));

  // pastores con poncho y sus animales (tres grupos)
  const g1 = grupo(raiz, 'Pastores1', [0.72, 0, 0.7], -30, 'pastores');
  figura(g1, 'Pastor', [0, 0, 0], 0, PASTOR(0, { lleva: 'cordero' }), 'pastores');
  figura(g1, 'Pastora', [0.3, 0, 0.12], -10, { h: 0.47, tunica: M('#9d0208', { r: 0.8 }), pollera: true, lliclla: 1, tocado: 'montera', colorMontera: '#7a1020', cabello: '#1d1410', melena: true, lleva: 'canasta', manos: 'delante' }, 'pastores');
  figura(g1, 'NinoPastor', [0.15, 0, 0.32], -20, PASTOR(2, { h: 0.32 }), 'pastores');

  const camino2 = (x0, z0, x1, z1, ry, obj) => anim.caminantes.push({ obj, ini: V(x0, 0, z0), fin: V(x1, 0, z1), t0: 1.5, dur: 16, ry });
  const p21 = figura(raiz, 'PastorAndenes1', [-0.95, 0, 0.5], 120, PASTOR(1, { lleva: 'cayado', tocado: 'sombrero', colorMontera: '#d9c7a0' }), 'pastores');
  const p22 = figura(raiz, 'PastorAndenes2', [-1.15, 0, 0.3], 120, PASTOR(3, { lleva: 'cordero' }), 'pastores');
  const l21 = camelido(raiz, 'LlamaAndenes1', [-1.2, 0, 0.62], 115, 0.6, { manta: 2, color: '#5b4636' });
  const l22 = camelido(raiz, 'LlamaAndenes2', [-1.45, 0, 0.42], 110, 0.56, { manta: 3, color: '#f2ede2' });
  camino2(-1.7, -0.4, -0.95, 0.5, 120, p21); camino2(-1.95, -0.5, -1.15, 0.3, 120, p22);
  camino2(-1.95, -0.25, -1.2, 0.62, 115, l21); camino2(-2.2, -0.4, -1.45, 0.42, 110, l22);

  const g3 = grupo(raiz, 'Pastores3', [1.75, 0, 0.95], -60, 'pastores');
  figura(g3, 'Quenista', [0, 0, 0], 0, PASTOR(4, { manos: 'flauta', tocado: 'montera', colorMontera: '#1d1d1f' }), 'pastores');
  camelido(g3, 'Alpaca2', [0.32, 0, -0.18], -30, 0.42, { alpaca: true, color: '#f1ece0', manta: false });
  camelido(g3, 'Alpaca3', [-0.3, 0, -0.25], 40, 0.4, { alpaca: true, color: '#3d2b20', manta: false, borlas: false });
  camelido(raiz, 'LlamaPastando', [0.95, 0, -0.7], -100, 0.58, { manta: 4, color: '#c9a77c' });

  // Reyes Magos que llegan con su llama
  const ropa = [['#5a189a', '#d9a93e', '#e0d6c8', '#e0d6c8', 'cofre'], ['#9d0208', '#f2b705', '#3a2a1e', '#3a2a1e', 'vasija'], ['#0b6e4f', '#e9dcc9', '#1d1410', null, 'cofre']];
  ropa.forEach(([t, m, cab, bar, lleva], i) => {
    const r = figura(raiz, 'Rey' + (i + 1), [0, 0, 0], -70, { h: 0.55, tunica: M(t, { r: 0.5 }), manto: m, ribete: true, cabello: cab, barba: bar, tocado: 'corona', lleva, manos: 'delante' }, 'reyes');
    anim.caminantes.push({ obj: r, ini: V(2.7 + i * 0.28, 0, 0.6 + i * 0.05), fin: V(1.0 + i * 0.25, 0, 0.3 - i * 0.18), t0: 8, dur: 14, ry: -70 });
  });
  const lr = camelido(raiz, 'LlamaReyes', [0, 0, 0], -80, 0.62, { manta: 1, color: '#f6f1e6' });
  anim.caminantes.push({ obj: lr, ini: V(3.6, 0, 0.55), fin: V(1.95, 0, -0.2), t0: 8.5, dur: 14, ry: -80 });

  // obra salesiana
  const sal = grupo(raiz, 'ObraSalesiana', [-1.5, 0, 1.0], 30);
  const db = figura(sal, 'DonBosco', [0, 0, 0], 20, { h: 0.52, tunica: M('#151517', { r: 0.6 }), cabello: '#3a2a1e', manos: 'abiertas', cinto: '#151517' }, 'donbosco');
  figura(sal, 'Joven1', [0.24, 0, 0.12], -60, { h: 0.36, tunica: M('#c1121f', { r: 0.7 }), cabello: '#1d1410', manos: 'delante', tocado: 'chullo', chulloSeed: 2 }, 'jovenes');
  figura(sal, 'Joven2', [0.1, 0, 0.3], 160, { h: 0.34, tunica: M('#1c3b8c', { r: 0.7 }), cabello: '#1d1410', manos: 'abiertas' }, 'jovenes');
  const j3 = figura(sal, 'Joven3', [-0.2, 0, 0.22], 50, { h: 0.33, tunica: M('#f2b705', { r: 0.7 }), cabello: '#1d1410', manos: 'delante', lleva: 'pelota' }, 'jovenes');
  anim.donbosco = db; anim.pelota = j3.userData.pelota;

  raiz.traverse(ob => { if (ob.userData.cuello) anim.cuellos.push(ob.userData.cuello); });
  // posición final por defecto (escena compuesta)
  for (const c of anim.caminantes) { c.obj.position.copy(c.fin); c.obj.rotation.y = c.ry * DEG; }
  return { raiz, anim };
}

export function fichaDe(obj) { for (let o = obj; o; o = o.parent) if (o.userData && o.userData.ficha) return o.userData.ficha; return null; }

// ======================================================================= movimiento (secuencia de 40 s + bucles)
export class Secuencia {
  constructor(anim, { audio = null, onSubtitulo = () => {}, retardo = 0.8 } = {}) {
    this.a = anim; this.audio = audio; this.onSub = onSubtitulo; this.retardo = retardo; this.t0 = null; this.subActual = null;
  }
  reproducir() {
    this.t0 = performance.now() / 1000; this.subActual = null;
    for (const c of this.a.caminantes) c.obj.position.copy(c.ini);
    if (this.audio) { this.audio.pause(); this.audio.currentTime = 0; clearTimeout(this._tm); this._tm = setTimeout(() => this.audio.play().catch(() => {}), this.retardo * 1000); }
  }
  detener() { this.t0 = null; if (this.audio) { this.audio.pause(); clearTimeout(this._tm); } this.onSub(''); for (const c of this.a.caminantes) { c.obj.position.copy(c.fin); c.obj.rotation.set(0, c.ry * DEG, 0); } }
  update() {
    const now = performance.now() / 1000, a = this.a;
    // bucles permanentes
    const e = a.estrella; e.rotation.z = Math.sin(now * 0.8) * 0.15; e.userData.brillo.scale.setScalar(e.userData.brillo.userData.base * (1 + 0.12 * Math.sin(now * 3)));
    const an = a.angel; an.position.y = an.userData.y0 + Math.sin(now * 1.4) * 0.025;
    for (const { piv, sx } of an.userData.alas) piv.rotation.y = sx * Math.sin(now * 5) * 0.25;
    a.nino.userData.luz.scale.setScalar(a.nino.userData.luz.userData.base * (1 + 0.1 * Math.sin(now * 1.7)));
    a.velas.forEach((v, i) => v.scale.setScalar(v.userData.base * (0.85 + 0.3 * Math.abs(Math.sin(now * 9 + i * 2.1) * Math.sin(now * 5.3 + i)))));
    a.cuellos.forEach((c, i) => { c.rotation.x = Math.sin(now * 0.9 + i * 1.3) * 0.12 + 0.05; c.rotation.y = Math.sin(now * 0.5 + i) * 0.15; });
    if (a.pelota) a.pelota.position.y = 0.33 * 0.06 + Math.abs(Math.sin(now * 3.2)) * 0.06;
    const br = a.donbosco.userData.brazos[1]; if (br) br.rotation.x = -0.6 - Math.sin(now * 1.1) * 0.25;
    // secuencia
    if (this.t0 === null) return;
    const t = now - this.t0, ta = t - this.retardo;
    const s = (x) => x * x * (3 - 2 * x), cl = (x) => Math.min(1, Math.max(0, x));
    for (const c of a.caminantes) {
      const k = cl((ta - c.t0) / c.dur);
      c.obj.position.lerpVectors(c.ini, c.fin, s(k));
      const rCam = Math.atan2(c.fin.x - c.ini.x, c.fin.z - c.ini.z), rFin = c.ry * DEG;
      let dA = ((rFin - rCam + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      c.obj.rotation.y = rCam + dA * cl((k - 0.85) / 0.15);
      const paso = k > 0 && k < 1;
      c.obj.position.y = paso ? Math.abs(Math.sin(t * 6)) * 0.012 : 0;
      c.obj.rotation.z = paso ? Math.sin(t * 6) * 0.03 : 0;
      if (c.obj.userData.patas) c.obj.userData.patas.forEach((p, j) => { p.rotation.x = paso ? Math.sin(t * 7 + (j % 2 ? Math.PI : 0) + (j > 1 ? Math.PI : 0)) * 0.35 : 0; });
    }
    const sub = SUBTITULOS.find(x => ta >= x.ini && ta < x.fin), txt = sub ? sub.txt : '';
    if (txt !== this.subActual) { this.subActual = txt; this.onSub(txt); }
  }
}

/** Entorno e iluminación para el visor (en RA se reemplaza por la luz estimada del ambiente). */
export function luzVisor(escena) {
  escena.add(new THREE.HemisphereLight(0xdfefff, 0x9b8c74, 1.0));
  const sol = new THREE.DirectionalLight(0xfff3df, 2.6);
  sol.position.set(3, 5, 3.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 16 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
  escena.add(sol); return sol;
}
