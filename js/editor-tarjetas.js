// ============================================================
// editor-tarjetas.js — carga diseños desde la BD con imágenes reales
// ============================================================

let canvas;
let PLANTILLAS_BD      = {};
let activeCategory     = 'cumple';
let plantillaActual    = null;
let objetosTexto       = {};
let objetoSeleccionado = null;
let ultimoObjeto       = null;   // mantiene referencia aunque el sidebar robe el foco

const BASE_URL = window.location.pathname.replace(/\/[^/]*$/, '/');

// Devuelve el objeto activo: si hay uno seleccionado úsalo,
// si no, usa el último conocido (cuando el sidebar robó el foco)
function objActivo() {
  return objetoSeleccionado || ultimoObjeto;
}

// ── INIT ──────────────────────────────────────────────────
window.onload = async function () {
  canvas = new fabric.Canvas('main-canvas', {
    width: 420, height: 560,
    backgroundColor: '#1a0533',
    selection: true,
  });

  // Evitar que el canvas pierda la selección al hacer clic en inputs del sidebar
  canvas.on('before:selection:cleared', (e) => {
    // Si el clic fue dentro del sidebar-right, cancelar la limpieza de selección
    if (e.e && e.e.target) {
      const sidebar = document.querySelector('.sidebar-right');
      if (sidebar && sidebar.contains(e.e.target)) {
        // No limpiamos ultimoObjeto, así los controles siguen funcionando
        return;
      }
    }
  });

  canvas.on('selection:created', onSeleccion);
  canvas.on('selection:updated', onSeleccion);
  canvas.on('selection:cleared', onDeseleccion);
  canvas.on('object:modified',   syncFields);

  await cargarDisenosDesdeAPI();

  const params   = new URLSearchParams(window.location.search);
  const disenoId = params.get('diseno');
  if (disenoId) {
    const todas = Object.values(PLANTILLAS_BD).flat();
    const match = todas.find(p => String(p.id) === String(disenoId));
    if (match) { activarCategoria(match.categoria_slug); cargarPlantilla(match); return; }
  }

  const primeraCat = Object.keys(PLANTILLAS_BD)[0];
  if (primeraCat) {
    activarCategoria(primeraCat);
    if (PLANTILLAS_BD[primeraCat].length > 0) cargarPlantilla(PLANTILLAS_BD[primeraCat][0]);
  }
};

// ── API ───────────────────────────────────────────────────
async function cargarDisenosDesdeAPI() {
  try {
    const resp = await fetch(BASE_URL + 'api/disenos.php');
    const ct   = resp.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('No es JSON');

    const data = await resp.json();
    if (!Array.isArray(data) || data.length === 0) { mostrarMensajeSinDisenos(); return; }

    PLANTILLAS_BD = {};
    data.forEach(d => {
      const cat = d.categoria_slug || 'otros';
      if (!PLANTILLAS_BD[cat]) PLANTILLAS_BD[cat] = [];
      PLANTILLAS_BD[cat].push(adaptarDisenoParaEditor(d));
    });

    construirTabsCategorias();
    const primeraCat = Object.keys(PLANTILLAS_BD)[0];
    if (primeraCat) renderizarGaleria(primeraCat);

  } catch (err) {
    console.error('Error cargando diseños:', err);
    mostrarMensajeSinDisenos();
  }
}

function adaptarDisenoParaEditor(d) {
  const camposRaw = Array.isArray(d.campos_editables) ? d.campos_editables : [];
  return {
    id:             d.id,
    nombre:         d.nombre,
    categoria_slug: d.categoria_slug,
    rutaImagen:     d.ruta_imagen || null,
    campos: camposRaw.map(c => ({
      id:    c.id    || ('c_' + Math.random().toString(36).slice(2)),
      label: c.label || c.id || 'Campo',
      x:     Number(c.x)    || 210,
      y:     Number(c.y)    || 200,
      text:  c.texto || c.text || c.label || '',
      font:  c.fuente || c.font || 'Montserrat',
      size:  Number(c['tamaño'] || c.size) || 28,
      color: c.color || '#ffffff',
      bold:  Boolean(c.negrita || c.bold),
    })),
  };
}

// ── TABS CATEGORÍAS ───────────────────────────────────────
const CAT_LABELS = {
  cumple:'🎂 Cumpleaños', boda:'💍 Bodas', quince:'✨ Quinceañera',
  bautizo:'🕊 Bautizo', graduacion:'🎓 Graduación',
};

function construirTabsCategorias() {
  const container = document.querySelector('.category-tabs');
  if (!container) return;
  container.innerHTML = '';

  Object.keys(PLANTILLAS_BD).forEach((cat, i) => {
    const btn = document.createElement('button');
    btn.className    = 'cat-tab' + (i === 0 ? ' active' : '');
    btn.dataset.cat  = cat;
    btn.textContent  = CAT_LABELS[cat] || cat;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = cat;
      renderizarGaleria(cat);
    });
    container.appendChild(btn);
  });

  activeCategory = Object.keys(PLANTILLAS_BD)[0] || 'cumple';
}

function activarCategoria(cat) {
  activeCategory = cat;
  document.querySelectorAll('.cat-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.cat === cat);
  });
  renderizarGaleria(cat);
}

// ── GALERÍA SIDEBAR ───────────────────────────────────────
function filterCategory(btn, cat) {
  document.querySelectorAll('.cat-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeCategory = cat;
  renderizarGaleria(cat);
}

function renderizarGaleria(cat) {
  const grid       = document.getElementById('poster-grid');
  const plantillas = PLANTILLAS_BD[cat] || [];
  grid.innerHTML   = '';

  if (plantillas.length === 0) {
    grid.innerHTML = '<div style="color:var(--muted);font-size:11px;padding:8px;">Sin diseños</div>';
    return;
  }

  plantillas.forEach((p, i) => {
    const div    = document.createElement('div');
    div.className = 'poster-thumb' + (i === 0 ? ' selected' : '');
    div.title     = p.nombre;

    const miniCv      = document.createElement('canvas');
    miniCv.width      = 90;
    miniCv.height     = 120;
    dibujarMiniPreview(miniCv, p);
    div.appendChild(miniCv);

    div.addEventListener('click', () => {
      document.querySelectorAll('.poster-thumb').forEach(t => t.classList.remove('selected'));
      div.classList.add('selected');
      cargarPlantilla(p);
    });

    grid.appendChild(div);
  });
}

function dibujarMiniPreview(cv, plantilla) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;

  ctx.fillStyle = '#1a0533';
  ctx.fillRect(0, 0, w, h);

  const dibujarTextos = () => {
    const scale = w / 420;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor  = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur   = 5;
    plantilla.campos.slice(0, 4).forEach(c => {
      ctx.fillStyle = c.color || '#fff';
      ctx.font = `${c.bold ? 'bold ' : ''}${Math.max(6, Math.round(c.size * scale))}px "${c.font}", sans-serif`;
      ctx.fillText(c.text, w / 2, c.y * scale);
    });
    ctx.shadowBlur = 0;
  };

  if (plantilla.rutaImagen) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.clearRect(0, 0, w, h);
      const esc = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      ctx.drawImage(img, (w - img.naturalWidth * esc) / 2, (h - img.naturalHeight * esc) / 2, img.naturalWidth * esc, img.naturalHeight * esc);
      dibujarTextos();
    };
    img.onerror = dibujarTextos;
    img.src = construirUrlImagen(plantilla.rutaImagen);
  } else {
    dibujarTextos();
  }
}

// ── CARGAR PLANTILLA EN CANVAS PRINCIPAL ─────────────────
function cargarPlantilla(plantilla) {
  plantillaActual = plantilla;
  objetosTexto    = {};
  canvas.clear();
  canvas.backgroundColor = '#1a0533';
  canvas.renderAll();

  if (plantilla.rutaImagen) {
    fabric.Image.fromURL(construirUrlImagen(plantilla.rutaImagen), (img) => {
      if (!img) { agregarCamposEditables(plantilla); return; }

      const escX = 420 / img.width;
      const escY = 560 / img.height;
      const esc  = Math.max(escX, escY);

      img.set({
        left:       (420 - img.width  * esc) / 2,
        top:        (560 - img.height * esc) / 2,
        scaleX:     esc,
        scaleY:     esc,
        selectable: false,
        evented:    false,
        objectType: 'bg',
      });

      canvas.add(img);
      canvas.sendToBack(img);
      agregarCamposEditables(plantilla);
    }, { crossOrigin: 'anonymous' });
  } else {
    const bg = new fabric.Rect({
      width: 420, height: 560, fill: '#1a0533',
      selectable: false, evented: false, objectType: 'bg',
    });
    canvas.add(bg);
    agregarCamposEditables(plantilla);
  }
}

function agregarCamposEditables(plantilla) {
  plantilla.campos.forEach(campo => {
    const t = new fabric.Text(campo.text, {
      left: campo.x, top: campo.y,
      fontSize: campo.size, fontFamily: campo.font,
      fill: campo.color,
      fontWeight: campo.bold ? 'bold' : 'normal',
      originX: 'center', originY: 'center',
      textAlign: 'center',
      objectType: 'campo', campoId: campo.id, campoLabel: campo.label,
      selectable: true, hasControls: true,
      cornerColor: '#c9a84c', cornerSize: 8, transparentCorners: false,
      shadow: 'rgba(0,0,0,0.65) 1px 2px 7px',
    });
    canvas.add(t);
    objetosTexto[campo.id] = t;
  });

  canvas.renderAll();
  renderizarCamposLista(plantilla);
  actualizarPropiedades(null);
}

function construirUrlImagen(ruta) {
  if (!ruta) return '';
  if (ruta.startsWith('http') || ruta.startsWith('/')) return ruta;
  return BASE_URL + ruta;
}

// ── CAMPOS LISTA ──────────────────────────────────────────
function renderizarCamposLista(plantilla) {
  const lista = document.getElementById('fields-list');
  lista.innerHTML = '';
  plantilla.campos.forEach(campo => {
    const chip = document.createElement('div');
    chip.className = 'field-chip';
    chip.id        = 'chip-' + campo.id;
    chip.innerHTML = `<span class="field-dot"></span> <span>${campo.label}</span>`;
    chip.addEventListener('click', () => {
      const obj = objetosTexto[campo.id];
      if (obj) { canvas.setActiveObject(obj); canvas.renderAll(); }
    });
    lista.appendChild(chip);
  });
}

// ── SELECCIÓN ─────────────────────────────────────────────
function onSeleccion(e) {
  const obj = e.selected[0];
  if (!obj || obj.objectType !== 'campo') return;
  objetoSeleccionado = obj;
  ultimoObjeto       = obj;   // ← guardar siempre
  actualizarPropiedades(obj);
  document.querySelectorAll('.field-chip').forEach(c => c.classList.remove('active'));
  const chip = document.getElementById('chip-' + obj.campoId);
  if (chip) chip.classList.add('active');
}
function onDeseleccion() {
  objetoSeleccionado = null;
  // NO limpiamos ultimoObjeto aquí — puede que el foco fue al sidebar
  // Solo ocultamos el panel si realmente no hay objeto útil
  // (ultimoObjeto se limpia al cargar nueva plantilla)
}
function syncFields() { if (objActivo()) actualizarPropiedades(objActivo()); }

function actualizarPropiedades(obj) {
  const panel = document.getElementById('text-props');
  const noSel = document.getElementById('no-selection-msg');
  if (!obj) { panel.style.display = 'none'; noSel.style.display = 'block'; return; }

  panel.style.display = 'flex';
  noSel.style.display = 'none';

  // ── Texto básico ──
  document.getElementById('prop-text').value      = obj.text;
  document.getElementById('prop-font').value      = obj.fontFamily;
  document.getElementById('prop-size').value      = obj.fontSize;
  document.getElementById('size-val').textContent = obj.fontSize;
  document.getElementById('prop-color').value     = obj.fill || '#ffffff';
  document.getElementById('prop-color-hex').value = obj.fill || '#ffffff';

  const bb = document.getElementById('btn-bold');
  const bi = document.getElementById('btn-italic');
  bb.style.borderColor = obj.fontWeight === 'bold'   ? 'var(--accent)' : '';
  bb.style.color       = obj.fontWeight === 'bold'   ? 'var(--accent)' : '';
  bi.style.borderColor = obj.fontStyle  === 'italic' ? 'var(--accent)' : '';
  bi.style.color       = obj.fontStyle  === 'italic' ? 'var(--accent)' : '';

  // ── Borde ──
  const tieneStroke = obj.strokeWidth > 0;
  document.getElementById('prop-stroke-on').checked       = tieneStroke;
  document.getElementById('prop-stroke-color').value      = obj.stroke || '#000000';
  document.getElementById('prop-stroke-hex').value        = obj.stroke || '#000000';
  document.getElementById('prop-stroke-width').value      = obj.strokeWidth || 0;
  document.getElementById('stroke-width-val').textContent = obj.strokeWidth || 0;

  // ── Sombra ──
  const sombra = obj.shadow;
  const tieneSombra = !!(sombra && sombra.blur > 0);
  document.getElementById('prop-shadow-on').checked = tieneSombra;

  if (sombra) {
    const colorSombra = sombra.color || 'rgba(0,0,0,0.65)';
    const hexSombra   = rgbaAHex(colorSombra);
    document.getElementById('prop-shadow-color').value      = hexSombra;
    document.getElementById('prop-shadow-hex').value        = hexSombra;
    document.getElementById('prop-shadow-blur').value       = sombra.blur  || 10;
    document.getElementById('shadow-blur-val').textContent  = sombra.blur  || 10;
    document.getElementById('prop-shadow-x').value          = sombra.offsetX || 2;
    document.getElementById('shadow-x-val').textContent     = sombra.offsetX || 2;
    document.getElementById('prop-shadow-y').value          = sombra.offsetY || 2;
    document.getElementById('shadow-y-val').textContent     = sombra.offsetY || 2;
  } else {
    document.getElementById('prop-shadow-blur').value      = 10;
    document.getElementById('shadow-blur-val').textContent = 10;
    document.getElementById('prop-shadow-x').value         = 2;
    document.getElementById('shadow-x-val').textContent    = 2;
    document.getElementById('prop-shadow-y').value         = 2;
    document.getElementById('shadow-y-val').textContent    = 2;
  }
}

// ── Helpers de color ──────────────────────────────────────
function rgbaAHex(color) {
  if (!color) return '#000000';
  if (color.startsWith('#')) return color.slice(0, 7);
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return '#000000';
  return '#' + [m[1], m[2], m[3]].map(n => parseInt(n).toString(16).padStart(2,'0')).join('');
}
function hexConAlpha(hex, alpha) {
  if (!hex || hex.length < 7) hex = '#000000';
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ── Borde (stroke) ────────────────────────────────────────
function toggleStroke(on) {
  const obj = objActivo(); if (!obj) return;
  if (on) {
    const color = document.getElementById('prop-stroke-color').value;
    let width = parseFloat(document.getElementById('prop-stroke-width').value);
    if (!width || width <= 0) { width = 2; document.getElementById('prop-stroke-width').value = width; document.getElementById('stroke-width-val').textContent = width; }
    obj.set({ stroke: color, strokeWidth: width, paintFirst: 'stroke' });
  } else {
    obj.set({ stroke: null, strokeWidth: 0 });
    document.getElementById('prop-stroke-width').value = 0;
    document.getElementById('stroke-width-val').textContent = 0;
  }
  canvas.requestRenderAll();
}

function updateStroke() {
  const obj = objActivo(); if (!obj) return;
  const color = document.getElementById('prop-stroke-color').value;
  document.getElementById('prop-stroke-hex').value = color;
  document.getElementById('prop-stroke-on').checked = true;
  const width = parseFloat(document.getElementById('prop-stroke-width').value) || 2;
  obj.set({ stroke: color, strokeWidth: width, paintFirst: 'stroke' });
  canvas.requestRenderAll();
}

function updateStrokeHex() {
  const obj = objActivo(); if (!obj) return;
  const hex = document.getElementById('prop-stroke-hex').value.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
  document.getElementById('prop-stroke-color').value = hex;
  document.getElementById('prop-stroke-on').checked = true;
  const width = parseFloat(document.getElementById('prop-stroke-width').value) || 2;
  obj.set({ stroke: hex, strokeWidth: width, paintFirst: 'stroke' });
  canvas.requestRenderAll();
}

function updateStrokeWidth(v) {
  const val = parseFloat(v);
  document.getElementById('stroke-width-val').textContent = val;
  const obj = objActivo(); if (!obj) return;
  if (val <= 0) {
    obj.set({ stroke: null, strokeWidth: 0 });
    document.getElementById('prop-stroke-on').checked = false;
  } else {
    const color = document.getElementById('prop-stroke-color').value;
    obj.set({ stroke: color, strokeWidth: val, paintFirst: 'stroke' });
    document.getElementById('prop-stroke-on').checked = true;
  }
  canvas.requestRenderAll();
}

// ── Sombra (shadow) ───────────────────────────────────────
function toggleShadow(on) {
  const obj = objActivo(); if (!obj) return;
  if (on) { _aplicarSombra(); }
  else { obj.set({ shadow: null }); canvas.requestRenderAll(); }
}

function _aplicarSombra() {
  const obj = objActivo(); if (!obj) return;
  const hex  = document.getElementById('prop-shadow-color').value;
  const blur = parseInt(document.getElementById('prop-shadow-blur').value) || 10;
  const offX = parseInt(document.getElementById('prop-shadow-x').value)    || 0;
  const offY = parseInt(document.getElementById('prop-shadow-y').value)    || 0;
  document.getElementById('shadow-blur-val').textContent = blur;
  document.getElementById('shadow-x-val').textContent    = offX;
  document.getElementById('shadow-y-val').textContent    = offY;
  document.getElementById('prop-shadow-hex').value       = hex;
  obj.set({ shadow: new fabric.Shadow({ color: hexConAlpha(hex, 0.85), blur: blur, offsetX: offX, offsetY: offY }) });
  canvas.requestRenderAll();
}

function updateShadow() {
  const obj = objActivo(); if (!obj) return;
  document.getElementById('prop-shadow-on').checked = true;
  _aplicarSombra();
}

function updateShadowColor() {
  const obj = objActivo(); if (!obj) return;
  document.getElementById('prop-shadow-hex').value = document.getElementById('prop-shadow-color').value;
  document.getElementById('prop-shadow-on').checked = true;
  _aplicarSombra();
}

function updateShadowHex() {
  const obj = objActivo(); if (!obj) return;
  const hex = document.getElementById('prop-shadow-hex').value.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
  document.getElementById('prop-shadow-color').value = hex;
  document.getElementById('prop-shadow-on').checked = true;
  _aplicarSombra();
}

// ── PROPIEDADES BÁSICAS ───────────────────────────────────
function updateText()  { const o=objActivo(); if(!o) return; o.set({text: document.getElementById('prop-text').value}); canvas.requestRenderAll(); }
function updateFont()  { const o=objActivo(); if(!o) return; o.set({fontFamily: document.getElementById('prop-font').value}); canvas.requestRenderAll(); }
function updateSize(v) { const o=objActivo(); if(!o) return; document.getElementById('size-val').textContent=v; o.set({fontSize: parseInt(v)}); canvas.requestRenderAll(); }
function updateColor() { const o=objActivo(); if(!o) return; const c=document.getElementById('prop-color').value; o.set({fill:c}); document.getElementById('prop-color-hex').value=c; canvas.requestRenderAll(); }
function updateColorHex() { const o=objActivo(); if(!o) return; const c=document.getElementById('prop-color-hex').value; if(/^#[0-9a-fA-F]{6}$/.test(c)){o.set({fill:c}); document.getElementById('prop-color').value=c; canvas.requestRenderAll();} }
function toggleBold()   { const o=objActivo(); if(!o) return; o.set({fontWeight: o.fontWeight==='bold'?'normal':'bold'}); canvas.requestRenderAll(); actualizarPropiedades(o); }
function toggleItalic() { const o=objActivo(); if(!o) return; o.set({fontStyle: o.fontStyle==='italic'?'normal':'italic'}); canvas.requestRenderAll(); actualizarPropiedades(o); }
function deleteSelected() { const o=objActivo(); if(!o) return; canvas.remove(o); objetoSeleccionado=null; ultimoObjeto=null; canvas.requestRenderAll(); actualizarPropiedades(null); }

function addTextField() {
  const t = new fabric.Text('Nuevo texto', {
    left: 210, top: 280, fontSize: 24, fontFamily: 'Montserrat', fill: '#ffffff',
    originX: 'center', originY: 'center', textAlign: 'center',
    objectType: 'campo', campoId: 'libre_' + Date.now(), campoLabel: 'Texto libre',
    selectable: true, cornerColor: '#c9a84c', cornerSize: 8, transparentCorners: false,
    shadow: 'rgba(0,0,0,0.65) 1px 2px 7px',
  });
  canvas.add(t);
  canvas.setActiveObject(t);
  canvas.renderAll();
}

function clearAllText() { if (plantillaActual) cargarPlantilla(plantillaActual); }

// ── DESCARGA ──────────────────────────────────────────────
function showDownloadModal() { document.getElementById('modal-overlay').classList.add('show'); }
function closeModal()        { document.getElementById('modal-overlay').classList.remove('show'); }
function donateThenDownload()  { alert('Aquí se abriría PayPal.'); closeModal(); downloadPDF(); }
function downloadDirectly()    { closeModal(); downloadPDF(); }

function downloadPDF() {
  canvas.discardActiveObject();
  canvas.renderAll();
  const { jsPDF } = window.jspdf;
  const dataUrl   = canvas.toDataURL({ format: 'png', multiplier: 2 });
  const pdf       = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [148, 197] });
  pdf.addImage(dataUrl, 'PNG', 0, 0, 148, 197);
  pdf.save('tarjeta-personalizada.pdf');
}

document.getElementById('modal-overlay').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

function mostrarMensajeSinDisenos() {
  const g = document.getElementById('poster-grid');
  if (g) g.innerHTML = '<div style="color:var(--muted);font-size:11px;padding:8px;">No se pudieron cargar los diseños.</div>';
}
