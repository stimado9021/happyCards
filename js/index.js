// ══════════════════════════════════════════════════════
// DATOS — en producción esto viene de fetch('/api/disenos')
// ══════════════════════════════════════════════════════
// DISENOS se llena desde la API — este array es solo de respaldo si no hay backend
let DISENOS = [];
const DISENOS_DEMO = [
  {
    id: 1, nombre: 'Celebración dorada', cat: 'cumple',
    catNombre: 'Cumpleaños', catIcon: '🎂',
    descargas: 87, badge: 'pop', badgeText: '⭐ Popular',
    desc: 'Diseño elegante en tonos dorados y morados. Perfecto para celebraciones especiales con un toque de lujo.',
    campos: ['Título','Nombre','Edad','Fecha','Hora y lugar'],
    bg: ['#1a0533','#3d0d6b','#1a0533'], textColor: '#f0c060',
  },
  {
    id: 2, nombre: 'Confetti festivo', cat: 'cumple',
    catNombre: 'Cumpleaños', catIcon: '🎂',
    descargas: 64, badge: null,
    desc: 'Diseño alegre en tonos azules con globos y detalles festivos. Ideal para cumpleaños animados.',
    campos: ['Título','Nombre','Subtítulo','Fecha y hora','Lugar'],
    bg: ['#0d1f3c','#1a3a6e','#0d1f3c'], textColor: '#64b5f6',
  },
  {
    id: 3, nombre: 'Rosa elegante', cat: 'cumple',
    catNombre: 'Cumpleaños', catIcon: '🎂',
    descargas: 52, badge: null,
    desc: 'Tonos rosados y florales para una celebración femenina y delicada. Muy popular para niñas y jóvenes.',
    campos: ['Título','Nombre','Edad','Fecha','Hora'],
    bg: ['#2d0a1e','#5c1a3a','#2d0a1e'], textColor: '#f48fb1',
  },
  {
    id: 4, nombre: 'Oro & Marfil', cat: 'boda',
    catNombre: 'Bodas', catIcon: '💍',
    descargas: 43, badge: 'new', badgeText: '✨ Nuevo',
    desc: 'Sofisticado diseño para bodas en dorado y marfil. Transmite elegancia y romanticismo eterno.',
    campos: ['Título','Nombres novios','Fecha','Hora','Lugar'],
    bg: ['#1a1508','#2e2410','#1a1508'], textColor: '#c9a84c',
  },
  {
    id: 5, nombre: 'Princesa real', cat: 'quince',
    catNombre: 'Quinceañera', catIcon: '✨',
    descargas: 38, badge: null,
    desc: 'Majestuoso diseño para quinceañeras con corona y destellos morados. Ideal para la reina del festejo.',
    campos: ['Título','Nombre','Subtítulo','Fecha','Hora y lugar'],
    bg: ['#1a0526','#3a0d52','#1a0526'], textColor: '#ce93d8',
  },
  {
    id: 6, nombre: 'Jardín primaveral', cat: 'boda',
    catNombre: 'Bodas', catIcon: '💍',
    descargas: 31, badge: null,
    desc: 'Diseño romántico con flores de temporada en verdes y blancos. Para bodas al aire libre y jardines.',
    campos: ['Título','Nombres','Fecha','Hora','Lugar','Código de vestimenta'],
    bg: ['#0a1f0a','#1a3a1a','#0a1f0a'], textColor: '#a5d6a7',
  },
  {
    id: 7, nombre: 'Luces de galaxia', cat: 'cumple',
    catNombre: 'Cumpleaños', catIcon: '🎂',
    descargas: 29, badge: null,
    desc: 'Diseño espacial con estrellas y nebulosas. Perfecto para cumpleaños temáticos o amantes del espacio.',
    campos: ['Título','Nombre','Edad','Fecha','Lugar'],
    bg: ['#050a1a','#0d1a3d','#050a1a'], textColor: '#90caf9',
  },
  {
    id: 8, nombre: 'Ángel de luz', cat: 'bautizo',
    catNombre: 'Bautizo', catIcon: '🕊',
    descargas: 24, badge: 'new', badgeText: '✨ Nuevo',
    desc: 'Suave y celestial diseño para bautizos en blancos y celestes. Transmite pureza y bendición.',
    campos: ['Nombre del bebé','Fecha del bautizo','Iglesia','Padrinos','Hora'],
    bg: ['#0a1a2e','#1a3a5e','#0a1a2e'], textColor: '#b3d9ff',
  },
  {
    id: 9, nombre: 'Toga & Birrete', cat: 'graduacion',
    catNombre: 'Graduación', catIcon: '🎓',
    descargas: 21, badge: null,
    desc: 'Diseño formal para celebrar el gran logro académico. Elegante en azul marino y dorado.',
    campos: ['Nombre','Carrera','Institución','Fecha de grado','Hora y lugar'],
    bg: ['#0a0e1a','#1a2240','#0a0e1a'], textColor: '#ffd700',
  },
  {
    id: 10, nombre: 'Tropical fiesta', cat: 'cumple',
    catNombre: 'Cumpleaños', catIcon: '🎂',
    descargas: 18, badge: null,
    desc: 'Colores vibrantes y motivos tropicales para una fiesta llena de energía y alegría caribeña.',
    campos: ['Título','Nombre','Edad','Fecha','Lugar'],
    bg: ['#0d2a1a','#1a4a2a','#0d2a1a'], textColor: '#69f0ae',
  },
  {
    id: 11, nombre: 'Mariposas doradas', cat: 'quince',
    catNombre: 'Quinceañera', catIcon: '✨',
    descargas: 16, badge: null,
    desc: 'Delicado diseño con mariposas doradas para la quinceañera que sueña con transformarse.',
    campos: ['Título','Nombre','Subtítulo','Fecha','Hora','Lugar'],
    bg: ['#1a0f00','#3a2500','#1a0f00'], textColor: '#ffcc80',
  },
  {
    id: 12, nombre: 'Noche de estrellas', cat: 'boda',
    catNombre: 'Bodas', catIcon: '💍',
    descargas: 14, badge: 'new', badgeText: '✨ Nuevo',
    desc: 'Romantic diseño nocturno para bodas al atardecer o de noche. Luna llena y cielo estrellado.',
    campos: ['Título','Nombres','Fecha','Hora','Lugar'],
    bg: ['#05051a','#0d0d30','#05051a'], textColor: '#e8d5ff',
  },
];

// ══════════════════════════════════════════════════════
// ESTADO
// ══════════════════════════════════════════════════════
let catActiva = 'todos';
let queryBusqueda = '';
let ordenActual = 'popular';

// ══════════════════════════════════════════════════════
// RENDER GALERÍA
// ══════════════════════════════════════════════════════
function getDisenosFiltrados() {
  // Usa los diseños del backend; si aún no han cargado usa los demo
  const fuente = (window.DISENOS && window.DISENOS.length > 0) ? window.DISENOS : DISENOS_DEMO;
  let lista = [...fuente];
  if (catActiva !== 'todos') lista = lista.filter(d => d.cat === catActiva);
  if (queryBusqueda) {
    const q = queryBusqueda.toLowerCase();
    lista = lista.filter(d =>
      d.nombre.toLowerCase().includes(q) ||
      d.catNombre.toLowerCase().includes(q) ||
      d.campos.some(c => c.toLowerCase().includes(q))
    );
  }
  if (ordenActual === 'popular') lista.sort((a,b) => b.descargas - a.descargas);
  if (ordenActual === 'nuevo')   lista.sort((a,b) => b.id - a.id);
  if (ordenActual === 'nombre')  lista.sort((a,b) => a.nombre.localeCompare(b.nombre));
  return lista;
}

function renderGaleria() {
  const gallery = document.getElementById('gallery');
  const lista   = getDisenosFiltrados();

  // Limpiar todo el contenido del gallery
  gallery.innerHTML = '';

  document.getElementById('count').textContent = lista.length;

  if (lista.length === 0) {
    gallery.innerHTML = `
      <div class="empty-state show">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">Sin resultados</div>
        <div class="empty-sub">Prueba con otro término o categoría</div>
      </div>`;
    return;
  }

  lista.forEach((d, i) => {
    const card = document.createElement('div');
    card.className = 'poster-card';
    card.style.animationDelay = (i * 0.04) + 's';
    card.dataset.id = d.id;

    // Canvas visual
    const visual = document.createElement('div');
    visual.className = 'poster-visual';
    const cv = crearMiniCanvas(d);
    visual.appendChild(cv);

    // Overlay
    const overlay = document.createElement('div');
    overlay.className = 'poster-overlay';
    const btn = document.createElement('button');
    btn.className = 'overlay-btn';
    btn.textContent = 'Ver detalles';
    overlay.appendChild(btn);
    visual.appendChild(overlay);

    // Badge
    if (d.badge) {
      const badge = document.createElement('div');
      badge.className = `poster-badge ${d.badge}`;
      badge.textContent = d.badgeText;
      visual.appendChild(badge);
    }

    // Info
    const info = document.createElement('div');
    info.className = 'poster-info';
    info.innerHTML = `
      <div class="poster-name">${d.nombre}</div>
      <div class="poster-meta">
        <span class="poster-cat">${d.catIcon} ${d.catNombre}</span>
        <span class="poster-downloads">⬇ ${d.descargas}</span>
      </div>
      <div class="poster-fields">
        ${d.campos.slice(0,3).map(c => `<span class="field-pill">${c}</span>`).join('')}
        ${d.campos.length > 3 ? `<span class="field-pill">+${d.campos.length-3}</span>` : ''}
      </div>`;

    card.appendChild(visual);
    card.appendChild(info);
    card.addEventListener('click', () => abrirModal(d));
    gallery.appendChild(card);
  });
}

// ══════════════════════════════════════════════════════
// MINI CANVAS (preview del poster)
// ══════════════════════════════════════════════════════
// Cache de imágenes ya cargadas para no recargarlas
const IMG_CACHE = {};

// Carga una imagen y la guarda en cache. Devuelve una Promise<HTMLImageElement>
function cargarImagen(url) {
  if (IMG_CACHE[url]) return Promise.resolve(IMG_CACHE[url]);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload  = () => { IMG_CACHE[url] = img; resolve(img); };
    img.onerror = () => reject(new Error('No se pudo cargar: ' + url));
    img.src = url;
  });
}

// Dibuja la imagen real del poster sobre el canvas.
// Si no hay imagen (o falla), dibuja el fondo de color como respaldo.
function dibujarPosterConImagen(cv, d) {
  const w   = cv.width;
  const h   = cv.height;
  const ctx = cv.getContext('2d');

  // Construir la URL de la imagen
  // ruta_imagen puede venir como:
  //   "uploads/tarjetas/poster1.jpg"      → relativa
  //   "/uploads/tarjetas/poster1.jpg"     → absoluta desde raíz
  const rutaBase = window.location.pathname.replace(/\/[^/]*$/, '/');
  const ruta = d.rutaImagen
    ? (d.rutaImagen.startsWith('http') || d.rutaImagen.startsWith('/')
        ? d.rutaImagen
        : rutaBase + d.rutaImagen)
    : null;

  if (ruta) {
    // Mostrar placeholder mientras carga
    dibujarFallback(ctx, d, w, h);

    cargarImagen(ruta)
      .then(img => {
        ctx.clearRect(0, 0, w, h);

        // Escalar la imagen para cubrir todo el canvas (object-fit: cover)
        const escala = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const iw = img.naturalWidth  * escala;
        const ih = img.naturalHeight * escala;
        const ix = (w - iw) / 2;
        const iy = (h - ih) / 2;
        ctx.drawImage(img, ix, iy, iw, ih);

        // Superponer los textos encima de la imagen
        dibujarTextos(ctx, d, w, h);
      })
      .catch(() => {
        // Si la imagen falla, mantener el fallback de color
        dibujarFallback(ctx, d, w, h);
        dibujarTextos(ctx, d, w, h);
      });
  } else {
    // Sin ruta de imagen: dibujar fondo de color
    dibujarFallback(ctx, d, w, h);
    dibujarTextos(ctx, d, w, h);
  }
}

// Fondo de color de respaldo (gradiente)
function dibujarFallback(ctx, d, w, h) {
  const bg = d.bg || ['#1a0533','#3d0d6b','#1a0533'];
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0,   bg[0]);
  grad.addColorStop(0.5, bg[1]);
  grad.addColorStop(1,   bg[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

// Textos sobre la imagen — usa los textos por defecto de la BD
function dibujarTextos(ctx, d, w, h) {
  const scale     = w / 420;
  const textColor = d.textColor || '#ffffff';
  // Preferir textosCampos (texto real del diseño) sobre campos (labels)
  const textos    = (d.textosCampos && d.textosCampos.length) ? d.textosCampos : (d.campos || []);

  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';

  // Sombra para legibilidad sobre cualquier fondo
  ctx.shadowColor   = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur    = 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;

  // Título superior (texto del campo[0])
  ctx.fillStyle = textColor;
  ctx.font = `${Math.round(20 * scale)}px "Dancing Script", cursive`;
  ctx.fillText(textos[0] || d.catNombre || '', w / 2, h * 0.22);

  // Nombre principal grande (texto del campo[1])
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(42 * scale)}px "Playfair Display", "Georgia", serif`;
  ctx.fillText(textos[1] || textos[0] || 'Nombre', w / 2, h * 0.38);

  // Texto secundario (campo[2] si existe)
  if (textos[2]) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `${Math.round(16 * scale)}px "Raleway", sans-serif`;
    ctx.fillText(textos[2], w / 2, h * 0.52);
  }

  // Fecha y hora al pie (campos[3] y [4] si existen)
  const pieTxt = [textos[3], textos[4]].filter(Boolean).join('  ·  ') || 'Fecha · Lugar · Hora';
  ctx.shadowBlur  = 4;
  ctx.fillStyle   = 'rgba(255,255,255,0.60)';
  ctx.font        = `${Math.round(12 * scale)}px sans-serif`;
  ctx.fillText(pieTxt, w / 2, h * 0.62);

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur  = 0;
}

// Crea el canvas de la tarjeta y dispara la carga asíncrona de la imagen
function crearMiniCanvas(d) {
  const cv = document.createElement('canvas');
  cv.width  = 420;
  cv.height = 560;
  dibujarPosterConImagen(cv, d);
  return cv;
}

// Para compatibilidad con el modal (que pasa un canvas ya existente)
function dibujarPoster(ctx, d, w, h) {
  const cv = ctx.canvas;
  dibujarPosterConImagen(cv, d);
}

// ══════════════════════════════════════════════════════
// MODAL DETALLE
// ══════════════════════════════════════════════════════
function abrirModal(d) {
  // Dibujar imagen real en el canvas del modal
  const cv  = document.getElementById('modal-canvas');
  cv.width  = 280;
  cv.height = 373;
  dibujarPosterConImagen(cv, d);

  document.getElementById('modal-cat').textContent      = d.catIcon + ' ' + d.catNombre;
  document.getElementById('modal-title').textContent    = d.nombre;
  document.getElementById('modal-downloads').textContent = d.descargas;
  document.getElementById('modal-fields-count').textContent = d.campos.length;
  document.getElementById('modal-desc').textContent     = d.desc;

  const fieldsList = document.getElementById('modal-fields-list');
  fieldsList.innerHTML = d.campos
    .map(c => `<div class="modal-field-chip">✏️ ${c}</div>`)
    .join('');

  // Enlace al editor con el ID del diseño
  document.getElementById('modal-btn-editor').href =
    `editor-tarjetas.html?diseno=${d.id}`;

  document.getElementById('modal-bg').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function cerrarModal(e) {
  if (e.target === document.getElementById('modal-bg')) {
    document.getElementById('modal-bg').classList.remove('open');
    document.body.style.overflow = '';
  }
}

// Cerrar con ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('modal-bg').classList.remove('open');
    document.body.style.overflow = '';
  }
});

// ══════════════════════════════════════════════════════
// FILTROS
// ══════════════════════════════════════════════════════
function filtrar(btn, cat) {
  document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  catActiva = cat;
  renderGaleria();
}

function buscar(q) {
  queryBusqueda = q.trim();
  renderGaleria();
}

function ordenar(val) {
  ordenActual = val;
  renderGaleria();
}

// ══════════════════════════════════════════════════════
// INIT — carga diseños desde la API PHP
// ══════════════════════════════════════════════════════

// Detecta automáticamente la ruta base (funciona en localhost y en hosting)
const API_BASE = (() => {
  const path = window.location.pathname;
  // Quita el nombre del archivo (index.html) y deja la carpeta
  return path.substring(0, path.lastIndexOf('/') + 1);
})();

function apiUrl(endpoint) {
  // Intenta primero con .htaccess (rutas limpias), si falla usa .php directo
  return API_BASE + 'api/' + endpoint + '.php';
}

// Convierte datos de la BD al formato que usa la galería
function adaptarDiseno(d) {
  const catIconos = {
    cumple:'🎂', boda:'💍', quince:'✨',
    bautizo:'🕊', graduacion:'🎓'
  };

  // Extraer campos: guardamos tanto el label como el texto por defecto
  const camposEditables = Array.isArray(d.campos_editables) ? d.campos_editables : [];
  const campos      = camposEditables.map(c => c.label || c.id);
  // textos por defecto para el preview (lo que aparece escrito en la imagen)
  const textosCampos = camposEditables.map(c => c.texto || c.text || c.label || '');

  return {
    id:          d.id,
    nombre:      d.nombre,
    cat:         d.categoria_slug,
    catNombre:   d.categoria_nombre,
    catIcon:     d.icono || catIconos[d.categoria_slug] || '🎉',
    descargas:   parseInt(d.descargas) || 0,
    badge:       d.destacado == 1 ? 'pop' : null,
    badgeText:   d.destacado == 1 ? '⭐ Popular' : null,
    desc:        d.descripcion || 'Diseño personalizable para tu evento especial.',
    campos,
    textosCampos,
    bg:          bgPorCategoria(d.categoria_slug),
    textColor:   colorPorCategoria(d.categoria_slug),
    rutaImagen:  d.ruta_imagen || null,
  };
}

function bgPorCategoria(cat) {
  const bgs = {
    cumple:     ['#1a0533','#3d0d6b','#1a0533'],
    boda:       ['#1a1508','#2e2410','#1a1508'],
    quince:     ['#1a0526','#3a0d52','#1a0526'],
    bautizo:    ['#0a1a2e','#1a3a5e','#0a1a2e'],
    graduacion: ['#0a0e1a','#1a2240','#0a0e1a'],
  };
  return bgs[cat] || ['#0d1a2e','#1a2e4a','#0d1a2e'];
}

function colorPorCategoria(cat) {
  const cols = {
    cumple:'#f0c060', boda:'#c9a84c', quince:'#ce93d8',
    bautizo:'#b3d9ff', graduacion:'#ffd700',
  };
  return cols[cat] || '#ffffff';
}

// Estado de carga
function mostrarCargando() {
  document.getElementById('count').textContent = '...';
  document.getElementById('gallery').innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--ink3);">
      <div style="font-size:32px;margin-bottom:12px;opacity:.3">⏳</div>
      <div style="font-size:14px;">Cargando diseños...</div>
    </div>`;
}

function mostrarError(msg) {
  document.getElementById('gallery').innerHTML = `
    <div style="grid-column:1/-1;text-align:center;padding:60px 20px;">
      <div style="font-size:32px;margin-bottom:12px;opacity:.4">⚠️</div>
      <div style="font-size:16px;font-weight:500;margin-bottom:8px;">No se pudo cargar la galería</div>
      <div style="font-size:13px;color:var(--ink3);">${msg}</div>
    </div>`;
}

window.onload = async () => {
  mostrarCargando();
  try {
    const url = apiUrl('disenos');
    const resp = await fetch(url);

    // Verificar que la respuesta sea JSON y no una página de error HTML
    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // El servidor devolvió HTML — probablemente un error PHP o .htaccess mal configurado
      const texto = await resp.text();
      console.error('La API devolvió HTML en vez de JSON. Respuesta:', texto.substring(0, 300));
      throw new Error(
        'La API devolvió HTML en vez de JSON. ' +
        'Verifica que disenos.php esté en la carpeta api/ y que config.php tenga las credenciales correctas. ' +
        'Abre test_api.php para más detalles.'
      );
    }

    if (!resp.ok) {
      const err = await resp.json();
      throw new Error(err.error || 'Error del servidor: ' + resp.status);
    }

    const data = await resp.json();

    if (!Array.isArray(data) || data.length === 0) {
      // La BD está vacía o todos los diseños están inactivos
      mostrarError('No hay diseños publicados aún. Añade diseños desde el panel de administración.');
      document.getElementById('count').textContent = '0';
      return;
    }

    // Adaptar datos al formato de la galería y renderizar
    window.DISENOS = data.map(adaptarDiseno);
    renderGaleria();

  } catch (err) {
    console.error('Error cargando diseños:', err);
    mostrarError(err.message);
    document.getElementById('count').textContent = '0';
  }
};