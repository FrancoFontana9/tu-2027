'use strict';
(() => {
const VERSION = 'my25m2vl';
const CLARO = '#fbf7f0', OSCURO = '#121212';
const app = document.getElementById('app');
const barra = document.getElementById('barra');
const botonSonido = document.getElementById('sonido');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

const lum = h => {
  const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
};
const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const textoSobre = bg => contraste(bg, CLARO) >= contraste(bg, OSCURO) ? CLARO : OSCURO;

const el = (tag, attrs = {}, ...hijos) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) n.setAttribute(k, v);
  for (const h of hijos) if (h != null && h !== false) n.append(h);
  return n;
};
const SVG = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => {
  const n = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
const azar = semilla => () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

/* ---------- fondos: cada pantalla usa uno distinto, todos viven arriba o en las esquinas ---------- */
let ondas = [];
function mancha(cx, cy, radio, color, semilla) {
  const r = azar(semilla * 7919 + 13), p = svg('path', { fill: color });
  const f = [r() * 6, r() * 6, r() * 6];
  p.dibujar = t => {
    const pts = [];
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * Math.PI * 2;
      const m = 1 + .1 * Math.sin(3 * a + f[0] + t) + .08 * Math.sin(2 * a + f[1] - t * .8) + .05 * Math.sin(4 * a + f[2] + t * .5);
      pts.push([cx + Math.cos(a) * radio * m, cy + Math.sin(a) * radio * m]);
    }
    const medio = (i) => { const a = pts[i % 14], b = pts[(i + 1) % 14]; return ((a[0] + b[0]) / 2).toFixed(1) + ' ' + ((a[1] + b[1]) / 2).toFixed(1); };
    let d = 'M' + medio(13);
    for (let k = 0; k < 14; k++) d += 'Q' + pts[k][0].toFixed(1) + ' ' + pts[k][1].toFixed(1) + ' ' + medio(k);
    p.setAttribute('d', d + 'Z');
  };
  p.dibujar(semilla);
  ondas.push(p);
  return p;
}
const ESTILOS = ['topo', 'aros', 'cintas', 'sol', 'burbujas', 'franjas', 'puntos'];
function fondo(estilo, cs, i, palabra) {
  const c = k => cs[(k + i) % cs.length];
  const raiz = svg('svg', { viewBox: '0 0 360 740', preserveAspectRatio: 'xMidYMin slice', class: 'fondo f-' + estilo, 'aria-hidden': 'true' });
  const g = (clase, x, y) => { const n = svg('g', { class: clase }); n.style.transformOrigin = x + 'px ' + y + 'px'; raiz.append(n); return n; };
  const pone = (padre, tag, a) => padre.append(svg(tag, a));
  if (estilo === 'topo') {
    const gr = g('late', 280, 80);
    for (let k = 0; k < 6; k++) gr.append(mancha(290 - k * 6, 80 + k * 5, 250 - k * 40, c(k), i + 3));
  } else if (estilo === 'aros') {
    const gr = g('late', 180, 190);
    for (let k = 0; k < 6; k++) pone(gr, 'circle', { cx: 180, cy: 190, r: 200 - k * 30, fill: k % 2 ? 'var(--bg)' : c(k / 2 | 0), class: 'aro', style: '--i:' + k });
  } else if (estilo === 'cintas') {
    for (let k = 0; k < 4; k++) {
      const y = 40 + k * 62;
      pone(g('fluye f' + (k % 2), 180, y), 'path', { d: `M-200 ${y}q95 -70 190 0t190 0t190 0t190 0t190 0`, fill: 'none', stroke: c(k), 'stroke-width': 40, 'stroke-linecap': 'round' });
    }
  } else if (estilo === 'sol') {
    const gr = g('gira', 180, 190);
    for (let k = 0; k < 18; k++) {
      const a = k / 18 * Math.PI * 2, b = a + .17;
      pone(gr, 'path', { d: `M180 190L${180 + Math.cos(a) * 215} ${190 + Math.sin(a) * 215}A215 215 0 0 1 ${180 + Math.cos(b) * 215} ${190 + Math.sin(b) * 215}Z`, fill: c(k % 2) });
    }
  } else if (estilo === 'burbujas') {
    [[40, 60, 95], [320, 90, 75], [250, 300, 55], [60, 300, 40], [185, 30, 34], [350, 250, 26]].forEach(([x, y, r], k) => g('flota b' + (k % 3), x, y).append(mancha(x, y, r, c(k), i + k)));
  } else if (estilo === 'franjas') {
    for (let k = 0; k < 4; k++) {
      const gr = g('corre f' + (k % 2), 180, 60);
      gr.setAttribute('transform', `rotate(-11 180 160) translate(0 ${k * 68 - 20})`);
      const t = svg('g', { class: 'marcha' + (k % 2 ? ' al-reves' : '') });
      pone(t, 'rect', { x: -500, y: 30, width: 1400, height: 58, rx: 29, fill: c(k) });
      const tx = svg('text', { x: -430, y: 72, fill: textoSobre(c(k)), class: 'cinta-texto' });
      tx.textContent = (palabra + ' • ').repeat(9);
      t.append(tx); gr.append(t);
    }
  } else if (estilo === 'puntos') {
    for (let f = 0; f < 7; f++) for (let k = 0; k < 8; k++) pone(raiz, 'circle', { cx: 25 + k * 45 + (f % 2) * 14, cy: 30 + f * 48, r: 17 - f * 1.9, fill: c((f + k) % 3), class: 'punto', style: '--i:' + (f + k) });
  } else if (estilo === 'esquinas') {
    g('flota b0', 360, 0).append(mancha(355, 5, 105, c(0), i + 1), mancha(360, 0, 62, c(1), i + 2));
    g('flota b1', 0, 740).append(mancha(-25, 750, 90, c(2), i + 5));
  }
  return raiz;
}

/* ---------- nieve y estallido ---------- */
const lienzo = document.getElementById('nieve');
const ctx = lienzo.getContext('2d');
let copos = [], pedazos = [], colorNieve = CLARO, topeNieve = 1;
function medirLienzo() {
  const d = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = innerWidth * d; lienzo.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', medirLienzo); medirLienzo();
function nevar(cantidad, tope = 1) {
  // nieve siempre clara; entre pantallas queda solo en la franja del dibujo, para no ensuciar el texto
  colorNieve = CLARO; topeNieve = tope;
  copos = Array.from({ length: cantidad }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight * tope, r: 1.5 + Math.random() * 3, v: 14 + Math.random() * 26, f: Math.random() * 6 }));
}
function estallar(colores, x, y) {
  pedazos = Array.from({ length: 110 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.random() - .5) * 3.4, v = 180 + Math.random() * 520;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 15, c: colores[i % colores.length], t: i % 3, g: Math.random() * 6, vida: 2.2 };
  });
}
let antes = 0, acum = 0;
function cuadro(ms) {
  const dt = Math.min((ms - antes) / 1000, .05); antes = ms;
  const reducido = quieto.matches;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.fillStyle = colorNieve;
  for (const c of copos) {
    if (!reducido) {
      c.y += c.v * dt; c.x += Math.sin(ms / 900 + c.f) * 10 * dt;
      if (c.y > innerHeight * topeNieve + 6) { c.y = -6; c.x = Math.random() * innerWidth; }
    }
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill();
  }
  pedazos = pedazos.filter(p => (p.vida -= dt) > 0);
  for (const p of pedazos) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= .99; p.g += 4 * dt;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.g); ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.vida);
    ctx.beginPath();
    if (p.t === 0) ctx.arc(0, 0, p.r, 0, 7);
    else if (p.t === 1) ctx.rect(-p.r, -p.r / 2, p.r * 2, p.r);
    else { ctx.moveTo(0, -p.r); ctx.lineTo(p.r, p.r); ctx.lineTo(-p.r, p.r); }
    ctx.fill(); ctx.restore();
  }
  acum += dt;
  if (!reducido && acum > 1 / 24) {
    acum = 0;
    for (const s of ondas) if (s.isConnected) s.dibujar(ms / 2600);
  }
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);

/* ---------- cifrado ---------- */
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/^(el|la|los|las|un|una)\s+/, '').replace(/[^a-z0-9]/g, '');
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function derivar(clave, salt, iteraciones) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(normalizar(clave)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iteraciones }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
}
const abrir = (llave, datos) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: datos.slice(0, 12) }, llave, datos.slice(12));

/* ---------- música ---------- */
const audio = new Audio();
audio.loop = true; audio.preload = 'auto'; audio.setAttribute('playsinline', ''); audio.crossOrigin = 'anonymous';
const SILENCIO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
let mezcla = null, volumen = null;
function destrabarAudio() {
  // se llama dentro del toque de "Entrar": iPhone solo deja sonar si hay un gesto
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC && !mezcla) {
    mezcla = new AC();
    volumen = mezcla.createGain();
    volumen.gain.value = 0;
    mezcla.createMediaElementSource(audio).connect(volumen).connect(mezcla.destination);
  }
  if (mezcla) mezcla.resume();
  if (audio.src && !audio.paused) return;
  audio.src = SILENCIO;
  audio.play().catch(() => {});
}
function arrancarMusica(url, tope) {
  audio.src = url;
  botonSonido.hidden = false;
  const subir = () => {
    if (!volumen) { audio.volume = Math.min(1, tope); return; }
    const t = mezcla.currentTime;
    volumen.gain.cancelScheduledValues(t);
    volumen.gain.setValueAtTime(0, t);
    volumen.gain.linearRampToValueAtTime(tope, t + 3);
  };
  audio.play().then(subir).catch(() => {
    addEventListener('pointerup', () => { mezcla && mezcla.resume(); audio.play().then(subir).catch(() => {}); }, { once: true });
  });
}
const ICONO = callado => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3z"/>${callado ? '<path d="M15 9l6 6M21 9l-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>' : '<path d="M15 8.5a5 5 0 010 7M17.5 5.5a9 9 0 010 13" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>'}</svg>`;
function pintarSonido() {
  botonSonido.innerHTML = ICONO(audio.muted);
  botonSonido.setAttribute('aria-label', audio.muted ? 'Activar música' : 'Silenciar');
}
pintarSonido();
botonSonido.addEventListener('click', () => {
  audio.muted = !audio.muted;
  pintarSonido();
  if (!audio.muted && audio.paused) audio.play().catch(() => {});
});
let base = null, sonando = null;
function sonar(pista) {
  if (!pista || sonando === pista.url) return;
  sonando = pista.url;
  arrancarMusica(pista.url, pista.tope);
}
document.addEventListener('visibilitychange', () => {
  if (botonSonido.hidden) return;
  if (document.hidden) audio.pause(); else { mezcla && mezcla.resume(); audio.play().catch(() => {}); }
});

/* ---------- caja en 3D ---------- */
function colorCaja() {
  const [a, b, c] = P.colores;
  const cuerpo = contraste(a, P.fondoCaja) > 1.4 ? a : b;
  const cinta = [c, b, a, ...P.colores, CLARO, OSCURO].find(x => x !== cuerpo && x !== P.fondoCaja && contraste(x, cuerpo) > 1.5) || CLARO;
  return { cuerpo, cinta };
}
function dibujarCaja(colores, clase = '') {
  const d = (c, ...h) => el('div', { class: c }, ...h);
  const caras = base => ['frente', 'derecha', 'atras', 'izquierda'].map(n => d(base + ' ' + n));
  const lazo = d('lazo', d('oreja o1'), d('oreja o2'), d('oreja o3'), d('oreja o4'), d('nudo'));
  const caja = el('div', { class: 'escena ' + clase, 'aria-hidden': 'true' },
    d('sombra'),
    d('cubo', d('interior'), ...caras('cara'), d('tapa', ...caras('borde'), d('techo'), lazo)));
  caja.style.setProperty('--caja', colores.cuerpo);
  caja.style.setProperty('--cinta', colores.cinta);
  return caja;
}

/* ---------- pantallas ---------- */
let P, pantallas = [], actual = -1, ocupado = false, indiceResumen = 0;

function pantalla(bg, clase = '') {
  const s = el('section', { class: 'pantalla ' + clase });
  s.style.setProperty('--bg', bg);
  s.style.setProperty('--fg', textoSobre(bg));
  const acento = P ? [...P.colores, CLARO, OSCURO].filter(c => c !== bg).sort((a, b) => contraste(b, bg) - contraste(a, bg)).find(c => c !== textoSobre(bg) && contraste(c, bg) >= 2.6) : null;
  s.style.setProperty('--ac', acento || textoSobre(bg));
  s.style.setProperty('--ac-fg', textoSobre(acento || textoSobre(bg)));
  // color para etiquetas: otro de la paleta, para que no todo sea blanco o negro
  const chip = P ? [...P.colores].filter(c => c !== bg && c !== textoSobre(bg)).sort((a, b) => contraste(b, bg) - contraste(a, bg)).find(c => contraste(c, bg) >= 1.6) : null;
  s.style.setProperty('--chip', chip || textoSobre(bg));
  s.style.setProperty('--chip-fg', textoSobre(chip || textoSobre(bg)));
  return s;
}
const otros = bg => P.colores.filter(c => c !== bg);
const parrafo = (t, clase) => el('p', clase ? { class: clase } : {}, t);
const enlace = (f, clase = 'btn') => f.url ? el('a', { class: clase, href: f.url, target: '_blank', rel: 'noopener noreferrer' }, f.boton) : null;

// cada palabra entra sola
function titulo(tag, texto, clase = '') {
  const h = el(tag, { class: 'titulo ' + clase });
  texto.split(/\s+/).forEach((p, i) => h.append(i ? ' ' : '', el('span', { class: 'w' }, el('span', { style: '--i:' + i }, p))));
  return h;
}
const frases = t => t.match(/[^.!?]+[.!?]+[»"']?\s*|[^.!?]+$/g) || [t];
const prosa = (t, clase = 'prosa') => el('p', { class: clase }, ...frases(t).map((f, i) => el('span', { class: 'frase', style: '--i:' + i }, f)));
const etiqueta = t => el('p', { class: 'etiqueta-tipo' }, t);

const ETIQUETAS = [
  [/^Otra canción/, 'Y como la música te destaca, te tenemos una canción más'], [/^Canción/, 'Recomendación musical'], [/^Artista/, 'Un artista para descubrir'], [/^Álbum/, 'Un disco para escuchar entero'],
  [/^Película/, 'Recomendación cinematográfica'], [/^(Serie|Miniserie)/, 'Para maratonear'], [/^Libro/, 'Recomendación literaria'], [/^Cuadro/, 'Una obra para mirar'],
  [/^Personaje/, 'Alguien que inspira'], [/^Persona para buscar/, 'Alguien para buscar'], [/^Momento/, 'Un momento de la historia'],
  [/^Experiencia/, 'Una experiencia para vivir'], [/^Hábito/, 'Un hábito para tu 2027'],
];
const rotulo = tipo => (ETIQUETAS.find(([r]) => r.test(tipo)) || [0, tipo])[1];
const clase = tipo => /canción|álbum|artista/i.test(tipo) ? 'disco' : /Libro|Película|Serie/.test(tipo) ? 'tapa-obra' : /Cuadro/.test(tipo) ? 'cuadro' : /Personaje|Persona/.test(tipo) ? 'retrato' : 'foto-libre';

const esMusica = f => /canción|álbum|artista/i.test(f.tipo);
function partes(f) {
  const i = f.eleccion.lastIndexOf(', ');
  if (/^Artista/.test(f.tipo)) { const j = f.eleccion.indexOf(', '); return { obra: f.eleccion.slice(j + 2), artista: f.eleccion.slice(0, j), queEs: 'Álbum' }; }
  return { obra: i < 0 ? f.eleccion : f.eleccion.slice(0, i), artista: i < 0 ? '' : f.eleccion.slice(i + 2), queEs: /Álbum/.test(f.tipo) ? 'Álbum' : 'Canción' };
}
function fichaMusica(f) {
  const p = partes(f);
  return el('div', { class: 'ficha' },
    el('span', { class: 'que de-obra' }, p.queEs), titulo('h2', p.obra, 'ajustar obra' + (p.obra.length > 30 ? ' largo' : '')),
    p.artista ? el('span', { class: 'que de-artista' }, 'Artista') : null, p.artista ? titulo('h2', p.artista, 'ajustar artista') : null);
}
function gorrito() {
  const g = svg('svg', { viewBox: '0 0 100 80', class: 'gorrito', 'aria-hidden': 'true' });
  g.innerHTML = `<path d="M14 62C18 28 42 6 66 10C82 13 90 28 92 46L80 40C76 34 72 34 70 40L80 62Z" fill="#d4202f"/>
    <path d="M66 10C82 13 90 28 92 46L80 40C76 34 72 34 70 40C70 26 68 16 66 10Z" fill="#a9141f"/>
    <rect x="6" y="56" width="82" height="20" rx="10" fill="#fbf7f0"/><circle cx="90" cy="50" r="11" fill="#fbf7f0"/>`;
  return g;
}
const sinVersion = t => t.replace(/\s*[(\[]\s*versi[oó]n libre\s*[)\]]/gi, '').replace(/\s*[,;·—–-]?\s*versi[oó]n libre/gi, '').trim();
function autorDe(t) {
  const limpio = sinVersion(t).replace(/^[—–-]\s*/, '');
  const i = limpio.indexOf(', ');
  return i < 0 ? [limpio, ''] : [limpio.slice(0, i), limpio.slice(i + 2)];
}
function figura(f, extra = '') {
  if (!f.src) return null;
  const tipo = clase(f.tipo);
  const fig = el('figure', { class: 'figura ' + tipo + ' ' + extra });
  const img = el('img', { src: f.src, alt: f.eleccion });
  if (tipo === 'disco') fig.append(el('div', { class: 'vinilo' }));
  fig.append(el('div', { class: 'marco' }, img));
  if (f.clip && esMusica(f)) {
    const onda = el('button', { class: 'onda nonav', type: 'button', 'aria-label': 'Pausar o reproducir' }, el('i'), el('i'), el('i'), el('i'));
    const tocar = () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); fig.classList.toggle('pausa', audio.paused); };
    fig.classList.add('nonav');
    fig.addEventListener('click', tocar);
    fig.append(onda);
  }
  if (f.credito) fig.append(el('figcaption', {}, 'Foto: ' + f.credito));
  return fig;
}

function crearPantalla(n) {
  const def = pantallas[n];
  const oscuro = [...P.colores].sort((a, b) => lum(a) - lum(b))[0];
  const bg = def.tipo === 'palabra' ? P.fondoPalabra : (def.fila && esMusica(def.fila)) || def.paso === 'texto' ? oscuro : P.colores[(def.grupo + 1) % P.colores.length];
  const s = pantalla(bg, def.tipo + (def.paso ? ' paso-' + def.paso : ''));
  const t = el('div', { class: 'texto' });
  const f = def.fila;
  const estilo = ESTILOS[def.grupo % ESTILOS.length];
  let dibujo = null;
  const atras = (e, palabra = '2027') => { dibujo = fondo(e, otros(bg), def.grupo, palabra); };
  const visual = (...h) => { s.append(el('div', { class: 'visual' }, dibujo, ...h)); dibujo = null; };
  const suelto = () => { if (dibujo) visual(); };
  switch (def.tipo) {
    case 'intro':
      if (def.paso === 'texto') {
        atras('franjas', '2027');
        visual();
        t.classList.add('carta');
        const vivos = P.colores.filter(c => contraste(c, bg) >= 3);
        const tono = k => vivos.length ? vivos[k % vivos.length] : CLARO;
        const v = (palabra, k) => el('b', { style: 'color:' + tono(k) }, palabra);
        const linea = (i, clase, ...h) => el('p', { class: 'parte ' + clase, style: '--i:' + i }, ...h);
        t.append(
          linea(0, 'saludo', el('span', { class: 'con-gorro' }, gorrito(), el('b', { style: 'color:' + tono(0) }, P.nombre + ','))),
          linea(1, 'idea', 'este regalo es una colección de recomendaciones pensadas solo para vos, para tu ', v('2027', 1), '.'),
          linea(2, 'lista', 'Hay cosas para ', v('escuchar', 0), ', ', v('mirar', 1), ', ', v('leer', 2), ' y ', v('hacer', 3), ', personas que te inspiren y una ', v('palabra', 0), ' para acompañarte.'),
          linea(3, 'cierre', 'Cada una dice por qué Papá Noel la eligió.'));
      } else {
        atras('aros');
        visual(P.foto ? el('figure', { class: 'figura persona' }, el('div', { class: 'marco' }, el('img', { src: P.foto, alt: 'Foto de ' + P.nombre }))) : el('div', { class: 'anio' }, '2027'));
        t.append(etiqueta(P.nombre), ...(P.apodo ? [el('p', { class: 'apodo' }, P.apodo)] : []), titulo('h1', 'Para lo que viene', 'ajustar'));
      }
      break;
    case 'cita':
      if (def.paso === 'porque') {
        atras('topo');
        visual(el('div', { class: 'gran-comilla', 'aria-hidden': 'true' }, '“'));
        t.append(el('h3', { class: 'por' }, 'Por qué esta cita'), prosa(P.cita.porque, 'prosa grande'));
      } else {
        atras('burbujas');
        visual();
        t.classList.add('debajo');
        const frase = P.cita.texto.replace(/^[«"]|[»"]$/g, '');
        const tarjeta = [...P.colores, OSCURO].filter(c => c !== bg).sort((a, b) => lum(a) - lum(b)).find(c => contraste(c, CLARO) >= 6) || OSCURO;
        const brillo = [...P.colores, CLARO].filter(c => c !== tarjeta && c !== bg).sort((a, b) => contraste(b, tarjeta) - contraste(a, tarjeta))[1] || CLARO;
        const q = el('blockquote', { style: `background:${tarjeta};--brillo:${contraste(brillo, tarjeta) >= 3 ? brillo : CLARO}` },
          el('span', { class: 'comilla abre', 'aria-hidden': 'true' }, '“'),
          titulo('p', frase, frase.length > 90 ? 'cita-texto larga' : 'cita-texto'),
          el('span', { class: 'comilla cierra', 'aria-hidden': 'true' }, '”'),
          el('footer', {}, el('strong', {}, autorDe(P.cita.autor)[0]), autorDe(P.cita.autor)[1] ? el('small', {}, autorDe(P.cita.autor)[1]) : null));
        t.append(q);
      }
      break;
    case 'regalo': {
      const palabra = rotulo(f.tipo).split(' ').pop();
      if (def.paso === 'porque') {
        if (f.src) s.append(el('div', { class: 'visual heroe ' + clase(f.tipo) }, el('img', { src: f.src, alt: '' })));
        else { atras(['cintas', 'sol', 'topo'][def.grupo % 3]); visual(); }
        t.append(el('h3', { class: 'por' }, 'Por qué'), prosa(f.porque, 'prosa grande'), el('p', { class: 'recuerda' }, esMusica(f) ? partes(f).obra + (partes(f).artista ? ' · ' + partes(f).artista : '') : f.eleccion));
        const b = enlace(f); if (b) t.append(b);
      } else {
        atras(f.src ? estilo : ['franjas', 'sol', 'cintas'][def.grupo % 3], palabra);
        if (f.src) visual(figura(f)); else visual();
        t.append(/^Otra canción/.test(f.tipo) ? el('p', { class: 'frase-especial' }, rotulo(f.tipo)) : etiqueta(rotulo(f.tipo)), esMusica(f) ? fichaMusica(f) : titulo('h2', f.eleccion, 'ajustar' + (f.eleccion.length > 55 ? ' largo' : '')));
        const b = enlace(f); if (b) t.append(b);
      }
      break;
    }
    case 'palabra': {
      const w = P.palabra.eleccion;
      if (def.paso === 'porque') {
        atras('sol');
        const enCrema = [...P.colores, OSCURO].filter(c => contraste(c, CLARO) >= 3);
        visual(el('div', { class: 'palabra-arriba' }, el('span', { style: 'color:' + (enCrema[0] || OSCURO) }, w), el('b', { style: 'color:' + (enCrema[1] || (enCrema[0] === OSCURO ? '#c32632' : OSCURO)) }, '2027')));
        t.append(el('h3', { class: 'por' }, 'Por qué'), prosa(P.palabra.porque, 'prosa grande'));
      } else {
        s.append(fondo('sol', otros(bg), 1), el('div', { class: 'halo' }));
        s.firstChild.classList.add('tenue');
        t.classList.add('centrado', 'palabra-centro');
        const h = el('h1', { class: 'palabrota' }, ...[...w].map((l, i) => el('span', { style: '--i:' + i }, l === ' ' ? '\u00a0' : l)));
        const colores = [...P.colores, CLARO, OSCURO].filter(c => contraste(c, CLARO) > 3.2);
        h.style.color = colores[0] || OSCURO;
        t.append(etiqueta('Tu palabra para'), el('div', { class: 'anio-chico' }, '2027'), el('div', { class: 'sello' }, h));
      }
      break;
    }
    case 'resumen': {
      t.append(titulo('h1', 'Tu 2027', 'ajustar'));
      const ul = el('div', { class: 'mosaico' });
      const tonos = [...P.colores, CLARO, OSCURO].filter(c => c !== bg);
      let k = 0;
      const azulejo = (cl, f, ...h) => {
        const c = tonos[k++ % tonos.length];
        const n = f && f.url ? el('a', { class: 'azulejo ' + cl, href: f.url, target: '_blank', rel: 'noopener noreferrer' }, ...h) : el('div', { class: 'azulejo ' + cl }, ...h);
        n.style.background = c; n.style.color = textoSobre(c); n.style.setProperty('--i', k);
        ul.append(n);
      };
      azulejo('ancho', null, el('span', {}, 'Tu cita'), el('b', {}, P.cita.texto), el('span', {}, sinVersion(P.cita.autor)));
      for (const x of P.filas) azulejo('', x, x.src ? el('img', { src: x.src, alt: '' }) : null, el('span', {}, x.tipo), el('b', {}, esMusica(x) ? partes(x).obra : x.eleccion), esMusica(x) && partes(x).artista ? el('em', {}, partes(x).artista) : null, x.url ? el('i', { 'aria-hidden': 'true' }, '↗') : null);
      if (P.palabra) azulejo('ancho final-palabra', null, el('span', {}, 'Tu palabra para 2027'), el('b', {}, P.palabra.eleccion));
      t.append(ul);
      break;
    }
    case 'final': {
      const cielo = el('div', { class: 'cielo' });
      cielo.append(trineo());
      s.append(cielo);
      const otra = el('button', { class: 'btn', type: 'button' }, 'Ver de nuevo');
      const res = el('button', { class: 'btn linea', type: 'button' }, 'Volver al resumen');
      otra.addEventListener('click', () => mostrarCaja());
      res.addEventListener('click', () => ir(indiceResumen, 'atras'));
      const redondo = (nombre, trazo, extra = '') => {
        const b = el('button', { class: 'btn redondo ' + extra, type: 'button', 'aria-label': nombre, title: nombre });
        b.innerHTML = `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${trazo}"/></svg>`;
        return b;
      };
      const compartir = redondo('Compartir', 'M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1');
      const cerrar = redondo('Cerrar', 'M6 6l12 12M18 6L6 18', 'linea');
      const imagen = armarImagen();
      compartir.addEventListener('click', async () => {
        const archivo = await imagen;
        try {
          if (navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo] }); return; }
        } catch (e) { if (e.name === 'AbortError') return; }
        const a = el('a', { href: URL.createObjectURL(archivo), download: archivo.name });
        document.body.append(a); a.click(); a.remove();
        compartir.setAttribute('aria-label', 'Imagen guardada');
        compartir.querySelector('path').setAttribute('d', 'M5 12l5 5L19 7');
      });
      cerrar.addEventListener('click', despedida);
      t.append(titulo('h1', 'Feliz Navidad, ' + P.nombre, 'ajustar'), dibujarCaja(colorCaja(), 'cajita cerrando'), el('div', { class: 'columna-botones' }, otra, res), el('div', { class: 'fila-botones' }, compartir, cerrar));
      break;
    }
  }
  suelto();
  s.append(t);
  return s;
}

/* imagen para historias (1080x1920): solo títulos, nada de los "por qué" */
async function armarImagen() {
  const c = el('canvas', { width: 1080, height: 1920 });
  const x = c.getContext('2d');
  const oscuro = [...P.colores].sort((a, b) => lum(a) - lum(b))[0];
  const vivos = [...P.colores, CLARO].filter(k => k !== oscuro && contraste(k, oscuro) >= 2.5);
  x.fillStyle = oscuro; x.fillRect(0, 0, 1080, 1920);
  const letra = (px, peso = 800) => { x.font = `${peso} ${px}px ${peso === 800 ? 'Bricolage' : 'Figtree'}, sans-serif`; };
  const entra = (texto, px, ancho, peso) => { letra(px, peso); while (px > 24 && x.measureText(texto).width > ancho) letra(px -= 2, peso); };
  const poner = (texto, px, y, color, peso = 800, izq = 80, ancho = 920) => { x.fillStyle = color; entra(texto, px, ancho, peso); x.fillText(texto, izq, y); };
  poner('Tu 2027', 190, 230, CLARO);
  poner(P.nombre, 74, 325, vivos[0] || CLARO);
  const elegidos = [/^Canción/, /^(Álbum|Artista)/, /^Película|^Serie|^Miniserie/, /^Libro/].map(r => P.filas.find(f => r.test(f.tipo))).filter(Boolean);
  for (let i = 0; i < elegidos.length; i++) {
    const f = elegidos[i], y = 400 + i * 250;
    if (f.src) {
      const im = new Image(); im.src = f.src; await im.decode().catch(() => {});
      const l = Math.min(im.naturalWidth, im.naturalHeight);
      if (l) x.drawImage(im, (im.naturalWidth - l) / 2, (im.naturalHeight - l) / 2, l, l, 80, y, 220, 220);
    }
    const p = esMusica(f) ? partes(f) : { obra: f.eleccion, artista: '' };
    poner(f.tipo, 36, y + 50, vivos[i % vivos.length] || CLARO, 900, 336, 664);
    poner(p.obra, 58, y + 122, CLARO, 800, 336, 664);
    if (p.artista) poner(p.artista, 40, y + 180, CLARO, 500, 336, 664);
  }
  if (P.palabra) {
    x.fillStyle = CLARO; x.beginPath(); x.roundRect ? x.roundRect(60, 1450, 960, 360, 180) : x.rect(60, 1450, 960, 360); x.fill();
    x.textAlign = 'center';
    poner('Mi palabra para 2027', 46, 1545, OSCURO, 900, 540, 800);
    poner(P.palabra.eleccion, 170, 1735, vivos.find(k => contraste(k, CLARO) >= 3) || oscuro, 800, 540, 820);
    x.textAlign = 'left';
  }
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  return new File([blob], 'mi-2027.png', { type: 'image/png' });
}
function despedida() {
  actual = -1;
  barra.hidden = true; document.body.classList.remove('con-barra');
  audio.pause(); botonSonido.hidden = true; sonando = null;
  const s = pantalla(P.fondoCaja, 'caja');
  const volverAbrir = el('button', { class: 'toca', type: 'button' }, 'Volver a abrir');
  volverAbrir.addEventListener('click', e => { e.stopPropagation(); botonSonido.hidden = false; audio.play().catch(() => {}); mostrarCaja(); });
  s.append(titulo('h2', '¡Feliz Navidad!', 'para'), dibujarCaja(colorCaja(), 'grande cerrando'), el('p', { class: 'chau' }, 'Ya podés cerrar esta pestaña.'), volverAbrir);
  colocar(s, 'circulo');
  nevar(40);
  window.close();
}

function trineo() {
  const s = svg('svg', { viewBox: '-4 -10 308 100', class: 'trineo', 'aria-hidden': 'true' });
  const reno = x => `<g transform="translate(${x} 0)">
    <ellipse cx="34" cy="46" rx="22" ry="11"/>
    <path d="M14 42L6 26L16 22L26 38Z"/><ellipse cx="9" cy="23" rx="10" ry="7"/>
    <path d="M12 18L8 2M10 9L2 4M14 17L22 4M18 11L27 10" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M20 52L6 66L2 64M28 54L22 72M44 54L54 70M52 50L68 60" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M54 40L63 34L58 46Z"/></g>`;
  s.innerHTML = `<g fill="currentColor">${reno(2)}${reno(82)}
    <path d="M66 46Q130 66 192 46" stroke="currentColor" stroke-width="2" fill="none"/>
    <path d="M178 34Q190 66 214 66L262 66Q280 60 278 30L262 46L226 46Q204 46 196 28Z"/>
    <path d="M184 80L270 80Q292 78 286 62" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M206 66L202 80M256 66L260 80" stroke="currentColor" stroke-width="5"/>
    <circle cx="256" cy="24" r="17"/>
    <path d="M210 46Q208 24 224 22Q240 22 240 46Z"/><circle cx="222" cy="16" r="9"/>
    <path d="M214 12Q222 -6 242 8L231 12Z"/><circle cx="243" cy="9" r="4"/></g>`;
  return s;
}

function ajustar(s) {
  const c = document.createElement('canvas').getContext('2d');
  for (const h of s.querySelectorAll('.ajustar, .palabrota, .cita-texto')) {
    let px = parseFloat(getComputedStyle(h).fontSize);
    const ancho = h.classList.contains('palabrota') ? h.parentElement.parentElement.clientWidth - 80 : h.clientWidth || h.parentElement.clientWidth - 48;
    const palabras = h.classList.contains('palabrota') ? [h.textContent] : h.textContent.split(/\s+/);
    while (px > 24) {
      c.font = `800 ${px}px Bricolage, Figtree, sans-serif`;
      if (palabras.every(p => c.measureText(p).width <= ancho)) break;
      px -= 2;
    }
    h.style.fontSize = px + 'px';
  }
}

function pintarBarra(s) {
  barra.hidden = false;
  document.body.classList.add('con-barra');
  barra.style.setProperty('--bg', s.style.getPropertyValue('--bg'));
  barra.style.setProperty('--fg', s.style.getPropertyValue('--fg'));
  const g = pantallas[actual].grupo;
  const delGrupo = pantallas.filter(p => p.grupo === g);
  const hecho = (delGrupo.indexOf(pantallas[actual]) + 1) / delGrupo.length;
  [...barra.children].forEach((i, k) => i.style.setProperty('--p', k < g ? 1 : k === g ? hecho : 0));
}

function colocar(s, modo) {
  const viejas = [...app.children];
  if (modo) { s.classList.add('entra', 'e-' + modo); viejas.forEach(v => v.classList.add('sale')); }
  app.append(s);
  ajustar(s);
  setTimeout(() => {
    viejas.forEach(v => v.remove());
    ondas = ondas.filter(o => o.isConnected);
  }, modo ? 650 : 0);
}

function ir(n, sentido) {
  if (ocupado || n < 0 || n >= pantallas.length || n === actual) return;
  ocupado = true;
  const mismoGrupo = actual >= 0 && pantallas[actual].grupo === pantallas[n].grupo;
  actual = n;
  const s = crearPantalla(n);
  pintarBarra(s);
  colocar(s, sentido === 'atras' ? 'atras' : mismoGrupo ? 'sube' : ['lado', 'circulo', 'zoom'][pantallas[n].grupo % 3]);
  const tipo = pantallas[n].tipo;
  nevar(tipo === 'final' ? 30 : 0);
  const clip = pantallas[n].fila && pantallas[n].fila.clip;
  sonar(clip ? { url: clip, tope: .12 } : base);
  setTimeout(() => { ocupado = false; }, 700);
}
const avanzar = () => ir(actual + 1);
const volver = () => ir(actual - 1, 'atras');

function mostrarCaja() {
  actual = -1; ocupado = false;
  sonar(base);
  barra.hidden = true; document.body.classList.remove('con-barra');
  const bg = P.fondoCaja;
  const s = pantalla(bg, 'caja');
  const boton = el('button', { class: 'toca', type: 'button' }, 'Tocá para abrir');
  const cj = dibujarCaja(colorCaja(), 'grande');
  s.append(titulo('h2', `Para ${P.nombre}, de Papá Noel`, 'para'), cj, boton);
  let abierta = false, y0 = null;
  const abrirCaja = () => {
    if (abierta) return;
    abierta = true;
    s.classList.add('abriendo');
    if (quieto.matches) { setTimeout(() => ir(0), 600); return; }
    setTimeout(() => {
      const r = cj.getBoundingClientRect();
      estallar([...P.colores, CLARO], r.left + r.width / 2, r.top + r.height * .4);
      nevar(80);
    }, 750);
    setTimeout(() => {
      const m = el('div', { class: 'mancha' });
      m.style.background = P.colores[1 % P.colores.length];
      document.body.append(m);
      m.getBoundingClientRect();
      m.classList.add('crece');
      setTimeout(() => { ir(0); m.remove(); }, 1150);
    }, 1900);
  };
  s.addEventListener('click', abrirCaja);
  s.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  s.addEventListener('touchend', e => { if (y0 != null && y0 - e.changedTouches[0].clientY > 40) abrirCaja(); });
  colocar(s);
  nevar(28);
}

/* ---------- gestos ---------- */
let inicio = null, deslizo = false;
app.addEventListener('pointerdown', e => { inicio = { x: e.clientX, y: e.clientY }; deslizo = false; });
app.addEventListener('touchstart', e => { inicio = { x: e.touches[0].clientX, y: e.touches[0].clientY, tactil: true }; deslizo = false; }, { passive: true });
function finGesto(x, y) {
  if (!inicio || actual < 0) return;
  const dx = x - inicio.x, dy = y - inicio.y;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { deslizo = true; dx < 0 ? avanzar() : volver(); }
  else if (Math.hypot(dx, dy) > 12) deslizo = true;
}
app.addEventListener('touchend', e => { finGesto(e.changedTouches[0].clientX, e.changedTouches[0].clientY); });
app.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') finGesto(e.clientX, e.clientY); });
app.addEventListener('click', e => {
  if (actual < 0 || deslizo || e.target.closest('a,button,input,label,.nonav')) return;
  const r = app.getBoundingClientRect();
  (e.clientX - r.left) < r.width / 3 ? volver() : avanzar();
});
addEventListener('keydown', e => {
  if (actual < 0) return;
  if (e.key === 'ArrowRight') avanzar();
  if (e.key === 'ArrowLeft') volver();
});

/* ---------- entrada ---------- */
function aviso(titulo, texto) {
  const s = pantalla('#121212', 'entrada');
  s.append(el('div', { class: 'texto' }, el('h2', {}, titulo), parrafo(texto)));
  colocar(s);
  nevar(70);
}

/* pantalla general: un cuadro por persona; cada regalo sigue pidiendo su contraseña */
async function portada() {
  let lista;
  try {
    const r = await fetch(`d/indice.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) throw new Error();
    lista = await r.json();
  } catch { return aviso('Tu 2027', 'Revisá tu conexión y volvé a abrir el enlace.'); }
  const s = pantalla('#121212', 'portada');
  const grilla = el('div', { class: 'grilla' });
  lista.forEach((p, i) => {
    const [fondo] = p.colores;
    const tinta = [...p.colores.slice(1), CLARO, OSCURO].sort((a, b) => contraste(b, fondo) - contraste(a, fondo))[0];
    const dibujo = svg('svg', { viewBox: '0 0 100 100', class: 'motivo', 'aria-hidden': 'true' });
    dibujo.innerHTML = `<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${p.motivo}</g>`;
    const cara = p.foto ? el('img', { src: `retratos/${p.slug}.jpg?v=${VERSION}`, alt: '' }) : dibujo;
    const a = el('a', { class: 'cuadro-regalo', href: p.slug + '/' }, gorrito(), cara, el('b', {}, p.nombre));
    a.style.background = fondo; a.style.color = tinta; a.style.setProperty('--i', i);
    grilla.append(a);
  });
  s.append(el('div', { class: 'texto' }, el('h1', {}, 'Tu 2027'), el('p', {}, 'Elegí tu regalo.'), grilla));
  await Promise.all(['800 40px Bricolage', '900 20px Figtree'].map(x => document.fonts.load(x).catch(() => {})));
  colocar(s);
}

async function inicioApp() {
  // el nombre va en la dirección (/pili); ?p=pili sigue andando
  const slug = (new URLSearchParams(location.search).get('p') || location.pathname.split('/').filter(x => x && x !== 'index.html').pop() || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!slug) return portada();
  let ficha;
  try {
    const r = await fetch(`d/${slug}.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) throw new Error();
    ficha = await r.json();
  } catch {
    return aviso('No lo encontramos', 'Revisá tu conexión y volvé a escanear el código QR.');
  }
  if (ficha.version && ficha.version !== VERSION && !new URLSearchParams(location.search).has('r')) {
    location.replace(`${slug}/?r=${ficha.version}`);
    return;
  }
  if (!window.crypto?.subtle) return aviso('Casi', 'Abrí este enlace con https en Safari o Chrome.');

  const bg = ficha.fondo;
  const s = pantalla(bg, 'entrada');
  const entrada = el('input', { id: 'clave', type: 'password', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'go' });
  const OJO = tachado => `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.2"/>${tachado ? '<path d="M4 4l16 16"/>' : ''}</svg>`;
  const ver = el('button', { class: 'ojo', type: 'button', 'aria-label': 'Ver lo que escribo' });
  ver.innerHTML = OJO(false);
  const boton = el('button', { class: 'btn', type: 'submit' }, 'Entrar');
  const error = el('p', { class: 'error', role: 'alert' });
  const form = el('form', {}, el('label', { for: 'clave' }, 'Contraseña'), el('div', { class: 'campo' }, entrada, ver), parrafo('Pista: ' + (ficha.pista || 'preguntale a Fran.')), boton, error);
  ver.addEventListener('click', () => {
    const oculta = entrada.type === 'password';
    entrada.type = oculta ? 'text' : 'password';
    ver.innerHTML = OJO(oculta);
    ver.setAttribute('aria-label', oculta ? 'Ocultar lo que escribo' : 'Ver lo que escribo');
  });
  const t = el('div', { class: 'texto' }, el('div', { class: 'adorno' }, fondo('burbujas', ficha.colores.filter(c => c !== bg), 1), dibujarCaja({ cuerpo: ficha.colores[1], cinta: ficha.colores[2] }, 'mini')), titulo('h1', ficha.nombre, 'ajustar'), parrafo('Un regalo de Navidad para vos.'), form);
  s.append(t);
  if (ficha.abierto) {
    entrada.value = ficha.abierto;
    for (const n of form.querySelectorAll('label, .campo, p:not(.error)')) n.hidden = true;
  }
  await Promise.all(['800 40px Bricolage', '900 20px Figtree'].map(x => document.fonts.load(x).catch(() => {})));
  colocar(s);
  nevar(36, .35);

  const LLAVE_INTENTOS = 't2027-intentos2-' + slug;
  const leerIntentos = () => { try { return JSON.parse(localStorage.getItem(LLAVE_INTENTOS)) || { n: 0, hasta: 0 }; } catch { return { n: 0, hasta: 0 }; } };
  let memoria = leerIntentos();
  const guardar = v => { memoria = v; try { localStorage.setItem(LLAVE_INTENTOS, JSON.stringify(v)); } catch {} };
  let reloj = null;
  function bloquear() {
    clearInterval(reloj);
    const paso = () => {
      const resta = Math.ceil((memoria.hasta - Date.now()) / 1000);
      if (resta <= 0) { clearInterval(reloj); guardar({ n: 0, hasta: 0 }); boton.disabled = false; boton.textContent = 'Entrar'; error.textContent = ''; return; }
      boton.disabled = true; boton.textContent = 'Esperá ' + resta + ' s';
      error.textContent = 'Preguntale a Fran.';
    };
    paso(); reloj = setInterval(paso, 500);
  }
  if (memoria.hasta > Date.now()) bloquear();

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (boton.disabled) return;
    destrabarAudio();
    boton.disabled = true; boton.textContent = 'Abriendo…'; error.textContent = '';
    try {
      const llave = await derivar(entrada.value, deB64(ficha.salt), ficha.iteraciones);
      let datos;
      try { datos = JSON.parse(new TextDecoder().decode(await abrir(llave, deB64(ficha.datos)))); }
      catch { throw new Error('clave'); }
      const bajar = async (m, tipo) => {
        if (!m) return null;
        try {
          const r = await fetch(`d/${m}?v=${VERSION}`);
          if (!r.ok) return null;
          return URL.createObjectURL(new Blob([await abrir(llave, new Uint8Array(await r.arrayBuffer()))], { type: tipo }));
        } catch { return null; }
      };
      const [foto, propio] = await Promise.all([bajar(datos.media.foto, 'image/jpeg'), bajar(datos.media.audio, 'audio/mpeg')]);
      const filas = [...datos.filas, datos.palabra].filter(Boolean);
      await Promise.all(filas.map(async f => { if (f.img) f.src = await bajar(f.img, 'image/jpeg'); }));
      await Promise.all([foto, ...filas.map(f => f.src)].filter(Boolean).map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); }));
      await Promise.all(['800 40px Bricolage', '900 20px Figtree', '500 18px Figtree'].map(x => document.fonts.load(x).catch(() => {})));
      guardar({ n: 0, hasta: 0 });
      for (const f of filas) f.eleccion = sinVersion(f.eleccion);
      P = { ...datos, foto };
      P.fondoCaja = bg;
      P.fondoPalabra = [...P.colores].sort((a, b) => lum(b) - lum(a)).find(c => c !== CLARO) || bg;
      let grupo = 0;
      const tanda = (tipo, pasos, extra = {}) => { pasos.filter(x => x !== false).forEach(paso => pantallas.push({ tipo, paso, grupo, ...extra })); grupo++; };
      pantallas = [];
      tanda('intro', ['', 'texto']);
      tanda('cita', ['', 'porque']);
      for (const fila of P.filas) tanda('regalo', ['', !!fila.porque && 'porque'], { fila });
      if (P.palabra) tanda('palabra', ['', !!P.palabra.porque && 'porque']);
      tanda('resumen', ['']);
      tanda('final', ['']);
      indiceResumen = pantallas.findIndex(p => p.tipo === 'resumen');
      barra.replaceChildren(...Array.from({ length: grupo }, () => el('i')));
      entrada.blur();
      base = propio ? { url: propio, tope: 1 } : datos.musica ? { url: datos.musica, tope: .12 } : null;
      sonando = null;
      if (base) sonar(base); else audio.removeAttribute('src');
      mostrarCaja();
    } catch (err) {
      boton.disabled = false; boton.textContent = 'Entrar';
      if (err.message !== 'clave') { error.textContent = 'Algo falló. Probá de nuevo.'; return; }
      const n = memoria.n + 1;
      if (n >= 4) { guardar({ n, hasta: Date.now() + 60000 }); bloquear(); return; }
      guardar({ n, hasta: 0 });
      if (n === 3) { error.textContent = 'Preguntale a Fran. Te dejo un intento más.'; return; }
      error.textContent = 'Esa no es. ' + (3 - n === 1 ? 'Te queda 1 intento.' : 'Te quedan 2 intentos.');
    }
  });
}
inicioApp();
})();
