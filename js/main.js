document.documentElement.classList.add('js');

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const EN = window.I18N_EN || {};

// ---------- Imágenes que todavía no existen ----------
document.querySelectorAll('figure[data-falta] img').forEach((img) => {
  const marcar = () => { img.parentElement.classList.add('is-empty'); img.remove(); };
  if (img.complete && img.naturalWidth === 0) marcar();
  else img.addEventListener('error', marcar);
});

// ---------- Idioma: guardar el español original del HTML ----------
const traducibles = [...document.querySelectorAll('[data-i18n]')];
const ES = {
  _title: document.title,
  _description: document.querySelector('meta[name="description"]').content,
  _wa_hello: (n, e) => `Hola Janis, soy ${n}${e ? ` de ${e}` : ''}.`,
  _wa_reason: (m) => `Motivo: ${m}.`,
};
traducibles.forEach((el) => { ES[el.dataset.i18n] = el.innerHTML; });
let lang = 'es';
const t = (k) => (lang === 'en' && EN[k] !== undefined ? EN[k] : ES[k]);

// ---------- Separar textos en letras o palabras ----------
function separar(el) {
  const modo = el.dataset.split;
  if (!el.closest('[aria-hidden="true"]')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  const nodos = [...el.childNodes];
  el.textContent = '';
  let n = 0;
  nodos.forEach((nodo) => {
    if (nodo.nodeType !== 3) { el.append(nodo); return; }
    nodo.textContent.split(/(\s+)/).forEach((parte) => {
      if (!parte) return;
      if (/^\s+$/.test(parte)) { el.append(' '); return; }
      const linea = document.createElement('span');
      linea.className = 'split-line';
      linea.setAttribute('aria-hidden', 'true');
      (modo === 'chars' ? [...parte] : [parte]).forEach((u) => {
        const s = document.createElement('span');
        s.className = 'split-unit';
        s.textContent = u;
        const d = modo === 'chars' ? 0.15 + Math.pow(n, 0.8) * 0.05 : Math.min(n, 8) * 0.07;
        s.style.setProperty('--d', `${d.toFixed(3)}s`);
        n++;
        linea.append(s);
      });
      el.append(linea);
    });
  });
}

// Manifiesto: cada palabra en su propio span para iluminarla al bajar
const manifiesto = document.querySelector('[data-words]');
let palabras = [];
function armarPalabras() {
  palabras = [];
  const original = manifiesto.cloneNode(true);
  manifiesto.textContent = '';
  const recorrer = (nodo, destino) => {
    [...nodo.childNodes].forEach((h) => {
      if (h.nodeType === 3) {
        h.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { destino.append(' '); return; }
          const s = document.createElement('span');
          s.className = 'word';
          s.textContent = p;
          palabras.push(s);
          destino.append(s);
        });
      } else {
        const copia = h.cloneNode(false);
        destino.append(copia);
        recorrer(h, copia);
      }
    });
  };
  recorrer(original, manifiesto);
}

// ---------- Cambiar idioma ----------
function aplicarIdioma(nuevo, animar) {
  lang = nuevo === 'en' ? 'en' : 'es';
  root.lang = lang;
  document.title = t('_title');
  document.querySelector('meta[name="description"]').content = t('_description');
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));

  traducibles.forEach((el) => {
    const html = t(el.dataset.i18n);
    if (el.matches('[data-split]') || el === manifiesto || el.innerHTML !== html) el.innerHTML = html;
    if (el.matches('[data-split]')) {
      separar(el);
      if (animar && el.classList.contains('is-in')) {
        el.classList.remove('is-in');
        void el.offsetWidth;
        el.classList.add('is-in');
      }
    }
  });
  armarPalabras();
  try { localStorage.setItem('lang', lang); } catch (e) { /* sin almacenamiento */ }
  if (efectosListos) alBajar();
}
let efectosListos = false;

const inicial = new URLSearchParams(location.search).get('lang') || (() => { try { return localStorage.getItem('lang'); } catch (e) { return null; } })() || 'es';
document.querySelectorAll('[data-split="chars"]').forEach(separar);
aplicarIdioma(inicial, false);

document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.lang === lang) return;
  aplicarIdioma(b.dataset.lang, true);
}));

// ---------- Entrada ----------
const arrancar = () => requestAnimationFrame(() => root.classList.add('is-loaded'));
Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 900))]).then(arrancar);

// ---------- Desplazamiento suave (Lenis) ----------
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.14, smoothWheel: true });
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

// ---------- Aparición al bajar ----------
const contar = (el) => {
  const fin = Number(el.dataset.count);
  if (reduce || !fin) return;
  const t0 = performance.now();
  const paso = (time) => {
    const p = clamp((time - t0) / 1400);
    el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 4)));
    if (p < 1) requestAnimationFrame(paso);
  };
  el.textContent = '0';
  requestAnimationFrame(paso);
};
const observados = document.querySelectorAll('.reveal, .wipe, [data-split="words"]');
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    if (!el.matches('[data-split]')) {
      const hermanos = [...el.parentElement.children].filter((h) => h.matches('.reveal, .wipe'));
      const i = Math.min(hermanos.indexOf(el), 5);
      el.style.setProperty('--d', `${(i * 0.1 - i * i * 0.006).toFixed(3)}s`);
    }
    el.classList.add('is-in');
    el.querySelectorAll('[data-count]').forEach(contar);
    io.unobserve(el);
  });
}, { rootMargin: '0px 0px -10% 0px' });
observados.forEach((el) => io.observe(el));

// ---------- Efectos ligados al scroll ----------
const intro = document.querySelector('.intro');
const foto = document.querySelector('.intro__photo');
const monte = document.querySelector('.intro__mound');
const seccionManifiesto = document.querySelector('.manifesto');
const wa = document.querySelector('.wa-float');
const contacto = document.getElementById('contacto');
const medias = finePointer && !reduce ? [...document.querySelectorAll('[data-speed]')] : [];

const vistaInicio = intro.closest('.view');

function alBajar() {
  const vh = window.innerHeight;
  const y = window.scrollY;
  const enInicio = !vistaInicio || vistaInicio.classList.contains('is-active');

  if (!reduce && enInicio) {
    // La forma oscura con borde rojo sube y tapa la portada antes de que llegue la frase
    const p = clamp(y / (vh * 0.6));
    monte.style.transform = `translate3d(0, ${(-p * 150).toFixed(2)}vh, 0)`;
    foto.style.transform = `scale(${(1 + p * 0.06).toFixed(3)})`;
  }

  if (palabras.length && enInicio) {
    const r = seccionManifiesto.getBoundingClientRect();
    const p = clamp((-r.top - vh * 0.15) / (r.height - vh * 1.6));
    const encendidas = reduce ? palabras.length : Math.round(p * palabras.length);
    palabras.forEach((w, i) => w.classList.toggle('is-on', i < encendidas));
  }

  const enContacto = enInicio && contacto.getBoundingClientRect().top < vh * 0.7;
  const pie = document.querySelector('.view.is-active > .footer');
  const enPie = pie && pie.getBoundingClientRect().top < vh - 10;
  wa.classList.toggle('is-visible', !enPie && (enInicio ? y > intro.offsetHeight && !enContacto : true));

  medias.forEach((m) => {
    const r = m.getBoundingClientRect();
    const desplazamiento = clamp(-(r.top + r.height / 2 - vh / 2) * Number(m.dataset.speed), -50, 50);
    m.style.setProperty('--py', `${desplazamiento.toFixed(1)}px`);
  });
}
let pendiente = false;
const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; alBajar(); }); } };
window.addEventListener('scroll', pedir, { passive: true });
window.addEventListener('resize', pedir);
efectosListos = true;
alBajar();

// ---------- Menú (pantalla dividida: foto a la izquierda, secciones a la derecha) ----------
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';
const EASE_IO = 'cubic-bezier(0.77, 0, 0.175, 1)';
const botonMenu = document.querySelector('.pill--menu');
const menu = document.getElementById('menu');
const panelMenu = menu.querySelector('.menu__panel');
const fotoMenu = menu.querySelector('.menu__photo');
function cerrarMenu() { if (!menu.hidden) abrirMenu(false); }
function abrirMenu(abrir) {
  botonMenu.setAttribute('aria-expanded', String(abrir));
  menu.hidden = !abrir;
  document.body.classList.toggle('menu-open', abrir);
  if (lenis) abrir ? lenis.stop() : lenis.start();
  document.body.style.overflow = abrir ? 'hidden' : '';
  if (abrir) {
    marcarActual();
    if (!reduce) {
      panelMenu.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 750, easing: EASE_IO });
      fotoMenu.animate([{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: EASE_IO });
      menu.querySelectorAll('nav a').forEach((a, i) => a.animate(
        [{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none' }],
        { duration: 800, delay: 300 + i * 55, easing: EASE, fill: 'backwards' }
      ));
    }
    menu.querySelector('.menu__close').focus({ preventScroll: true });
  } else {
    botonMenu.focus({ preventScroll: true });
  }
}
botonMenu.addEventListener('click', () => abrirMenu(menu.hidden));
menu.querySelector('.menu__close').addEventListener('click', () => abrirMenu(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarMenu(); });

// ---------- Páginas: una sección a la vez, con cortina negra al cambiar ----------
const vistas = [...document.querySelectorAll('.view')];
let vistaActual = vistas.find((v) => v.classList.contains('is-active')) || vistas[0];
const cortina = document.querySelector('.curtain');
const tituloCortina = cortina.querySelector('.curtain__title');
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const tituloDe = (id) => { const a = menu.querySelector(`nav a[href="#${id}"]`); return a ? a.textContent.trim() : ''; };

function marcarActual() {
  menu.querySelectorAll('nav a').forEach((a) => {
    if (a.getAttribute('href') === `#${vistaActual.dataset.view}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function destinoDe(hash) {
  const id = (hash || '').replace(/^#/, '');
  const el = id ? document.getElementById(id) : null;
  const vista = el ? el.closest('.view') : null;
  return vista ? { id, el, vista } : null;
}

function desplazarA(d, inmediato) {
  const y = d.el === d.vista.firstElementChild ? 0 : d.el.getBoundingClientRect().top + window.scrollY;
  if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: inmediato, force: true, duration: 1.4 }); }
  else window.scrollTo({ top: y, behavior: inmediato || reduce ? 'auto' : 'smooth' });
}

function mostrar(d) {
  vistas.forEach((v) => v.classList.toggle('is-active', v === d.vista));
  vistaActual = d.vista;
  marcarActual();
  desplazarA(d, true);
  alBajar();
}

let navegando = false;
async function irA(hash, guardar = true) {
  const d = destinoDe(hash);
  if (!d || navegando) return;
  if (guardar && location.hash !== `#${d.id}`) history.pushState(null, '', `#${d.id}`);

  // Misma página: solo bajar hasta el lugar
  if (d.vista === vistaActual) { cerrarMenu(); desplazarA(d, false); return; }

  if (reduce) { cerrarMenu(); mostrar(d); return; }

  navegando = true;
  tituloCortina.textContent = tituloDe(d.id === 'contacto' ? 'contacto' : d.vista.dataset.view);
  cortina.classList.add('is-on');
  tituloCortina.animate([{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 250, easing: EASE, fill: 'backwards' });
  await cortina.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }], { duration: 650, easing: EASE_IO, fill: 'forwards' }).finished;
  cerrarMenu();
  mostrar(d);
  await dormir(450);
  await cortina.animate([{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 700, easing: EASE_IO, fill: 'forwards' }).finished;
  cortina.classList.remove('is-on');
  navegando = false;
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !destinoDe(a.getAttribute('href'))) return;
  e.preventDefault();
  irA(a.getAttribute('href'));
});
window.addEventListener('popstate', () => irA(location.hash || '#inicio', false));

// Si se abre con un enlace directo (por ejemplo …/#proyectos), mostrar esa página
if (location.hash && destinoDe(location.hash)) mostrar(destinoDe(location.hash));
marcarActual();

// ---------- Blanco y negro / color ----------
const modo = document.querySelector('.mode');
modo.addEventListener('click', () => modo.setAttribute('aria-pressed', String(root.classList.toggle('is-color'))));

// ---------- Formulario: arma el mensaje y abre WhatsApp ----------
document.getElementById('form-wa').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const texto = [t('_wa_hello')(f.get('nombre'), f.get('empresa')), t('_wa_reason')(f.get('motivo')), '', f.get('mensaje')].join('\n');
  window.open(`https://wa.me/56998044476?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
});

// ---------- Solo con mouse: cursor ----------
if (finePointer && !reduce) {
  root.classList.add('has-cursor');
  const cursor = document.querySelector('.cursor');
  let mx = -100, my = -100, cx = -100, cy = -100;
  window.addEventListener('pointermove', (e) => {
    mx = e.clientX; my = e.clientY;
    cursor.classList.remove('is-out');
    cursor.classList.toggle('is-link', !!e.target.closest('a, button, select, input, textarea'));
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.add('is-out'));
  const seguir = () => {
    cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(seguir);
  };
  seguir();
}

document.querySelectorAll('.year').forEach((y) => { y.textContent = new Date().getFullYear(); });
