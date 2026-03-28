// ═══════════════════════════════════════════════════
// DATOS MOCK (en producción vienen de PHP/MySQL via fetch)
// ═══════════════════════════════════════════════════
const DISENOS = [
  {id:1, nombre:'Celebración dorada',    cat:'cumple', campos:5, descargas:87, activo:true,  color:'#3d0d6b'},
  {id:2, nombre:'Confetti festivo',       cat:'cumple', campos:5, descargas:64, activo:true,  color:'#1a3a6e'},
  {id:3, nombre:'Rosa elegante',          cat:'cumple', campos:5, descargas:52, activo:true,  color:'#5c1a3a'},
  {id:4, nombre:'Oro & Marfil',           cat:'boda',   campos:5, descargas:43, activo:true,  color:'#2e2410'},
  {id:5, nombre:'Princesa real',          cat:'quince', campos:5, descargas:38, activo:true,  color:'#3a0d52'},
  {id:6, nombre:'Tropical cumple',        cat:'cumple', campos:4, descargas:29, activo:false, color:'#0d3a2e'},
  {id:7, nombre:'Minimalista boda',       cat:'boda',   campos:4, descargas:25, activo:true,  color:'#1a1a2e'},
  {id:8, nombre:'Vintage quinceañera',    cat:'quince', campos:6, descargas:21, activo:true,  color:'#2e0a1a'},
];

const CAT_NAMES = {cumple:'Cumpleaños', boda:'Bodas', quince:'Quinceañera', bautizo:'Bautizo', graduacion:'Graduación'};
const CAT_EMOJIS = {cumple:'🎂', boda:'💍', quince:'✨', bautizo:'🕊', graduacion:'🎓'};

const DONACIONES = [
  {nombre:'María G.', email:'m***@gmail.com', monto:5.00,  diseno:'Celebración dorada', fecha:'Hoy 14:22', estado:'completado'},
  {nombre:'Carlos R.', email:'c***@yahoo.com', monto:2.00, diseno:'Confetti festivo',   fecha:'Hoy 11:05', estado:'completado'},
  {nombre:'Ana P.',    email:'a***@gmail.com', monto:3.00, diseno:'Oro & Marfil',       fecha:'Ayer 19:30', estado:'completado'},
  {nombre:'Luis M.',   email:'l***@hotmail.com',monto:1.50,diseno:'Rosa elegante',      fecha:'Ayer 09:12', estado:'completado'},
  {nombre:'Sofia K.',  email:'s***@gmail.com', monto:5.00, diseno:'Princesa real',      fecha:'21 mar',     estado:'completado'},
];

const LOGS = [
  {color:'green', msg:'Diseño "Celebración dorada" publicado',    time:'Hace 2h'},
  {color:'blue',  msg:'3 nuevas descargas de "Confetti festivo"', time:'Hace 4h'},
  {color:'amber', msg:'Donación de $5.00 recibida de María G.',   time:'Hace 5h'},
  {color:'green', msg:'Categoría "Graduación" creada',            time:'Ayer'},
  {color:'red',   msg:'Diseño "Tropical cumple" desactivado',     time:'Ayer'},
];

const DESCARGAS_HOY = [
  {diseno:'Celebración dorada', cat:'cumple', hora:'14:35', dono:true},
  {diseno:'Oro & Marfil',       cat:'boda',   hora:'13:12', dono:false},
  {diseno:'Confetti festivo',   cat:'cumple', hora:'12:50', dono:false},
  {diseno:'Princesa real',      cat:'quince', hora:'11:33', dono:true},
  {diseno:'Rosa elegante',      cat:'cumple', hora:'10:08', dono:false},
];

// ═══════════════════════════════════════════════════
// NAVEGACIÓN
// ═══════════════════════════════════════════════════
const sectionTitles = {
  dashboard: 'Dashboard', disenos: 'Diseños',
  nuevo: 'Nuevo diseño', categorias: 'Categorías',
  donaciones: 'Donaciones', ajustes: 'Ajustes'
};

function navTo(el, section) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById('sec-' + section).classList.add('active');
  document.getElementById('page-title').textContent = sectionTitles[section] || section;
}
function navToNew() { navTo(null, 'nuevo'); }

// ═══════════════════════════════════════════════════
// RENDER TABLAS
// ═══════════════════════════════════════════════════
function miniCanvasBg(color, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Aa', w/2, h/2+4);
  return c;
}

function renderDashboard() {
  // Últimas descargas
  const tb = document.getElementById('tb-descargas');
  tb.innerHTML = DESCARGAS_HOY.map(d => `
    <tr>
      <td><strong style="font-size:13px">${d.diseno}</strong></td>
      <td><span class="badge badge-gray">${CAT_EMOJIS[d.cat]} ${CAT_NAMES[d.cat]}</span></td>
      <td style="color:var(--ink3);font-size:12px">${d.hora}</td>
      <td>${d.dono ? '<span class="badge badge-green">💛 Sí</span>' : '<span class="badge badge-gray">No</span>'}</td>
    </tr>`).join('');

  // Log
  const log = document.getElementById('log-list');
  log.innerHTML = LOGS.map(l => `
    <div class="log-item">
      <div class="log-dot ${l.color}"></div>
      <div><div class="log-msg">${l.msg}</div><div class="log-time">${l.time}</div></div>
    </div>`).join('');

  // Populares
  const tp = document.getElementById('tb-populares');
  tp.innerHTML = DISENOS.slice(0,5).map(d => {
    const cv = miniCanvasBg(d.color, 40, 52);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td></td>
      <td><strong>${d.nombre}</strong></td>
      <td><span class="badge badge-gray">${CAT_EMOJIS[d.cat]} ${CAT_NAMES[d.cat]}</span></td>
      <td><strong>${d.descargas}</strong></td>
      <td>${d.activo ? '<span class="badge badge-green">● Activo</span>' : '<span class="badge badge-amber">● Inactivo</span>'}</td>
      <td style="display:flex;gap:6px;">
        <button class="btn btn-ghost btn-sm" onclick="toast('Editando ${d.nombre}')">✏️</button>
        <button class="btn btn-ghost btn-sm" onclick="toggleActivo(${d.id})">⏸</button>
      </td>`;
    const wrap = document.createElement('div');
    wrap.className = 'td-thumb';
    wrap.appendChild(cv);
    tr.cells[0].appendChild(wrap);
    return tr;
  });
  tp.innerHTML = '';
  DISENOS.slice(0,5).forEach(d => {
    const cv = miniCanvasBg(d.color, 40, 52);
    const tr = document.createElement('tr');
    const tdThumb = document.createElement('td');
    const wrap = document.createElement('div');
    wrap.className = 'td-thumb';
    wrap.appendChild(cv);
    tdThumb.appendChild(wrap);
    tr.appendChild(tdThumb);
    tr.insertAdjacentHTML('beforeend', `
      <td><strong>${d.nombre}</strong></td>
      <td><span class="badge badge-gray">${CAT_EMOJIS[d.cat]} ${CAT_NAMES[d.cat]}</span></td>
      <td><strong>${d.descargas}</strong></td>
      <td>${d.activo ? '<span class="badge badge-green">● Activo</span>' : '<span class="badge badge-amber">● Inactivo</span>'}</td>
      <td style="display:flex;gap:4px;">
        <button class="btn btn-ghost btn-sm" onclick="toast('Editando: ${d.nombre}')">✏️</button>
        <button class="btn btn-ghost btn-sm" onclick="toggleActivo(${d.id})">⏸</button>
      </td>`);
    tp.appendChild(tr);
  });
}

function renderDisenos(filter) {
  const lista = filter && filter !== 'todos' ? DISENOS.filter(d => d.cat === filter) : DISENOS;
  const tb = document.getElementById('tb-disenos-full');
  tb.innerHTML = '';
  lista.forEach(d => {
    const cv = miniCanvasBg(d.color, 40, 52);
    const tr = document.createElement('tr');
    const tdThumb = document.createElement('td');
    const wrap = document.createElement('div');
    wrap.className = 'td-thumb';
    wrap.appendChild(cv);
    tdThumb.appendChild(wrap);
    tr.appendChild(tdThumb);
    tr.insertAdjacentHTML('beforeend', `
      <td><strong>${d.nombre}</strong><br><span style="font-size:11px;color:var(--ink3)">ID #${d.id}</span></td>
      <td><span class="badge badge-gray">${CAT_EMOJIS[d.cat]} ${CAT_NAMES[d.cat]}</span></td>
      <td>${d.campos} campos</td>
      <td><strong>${d.descargas}</strong></td>
      <td>
        <label class="toggle" style="display:inline-flex">
          <input type="checkbox" ${d.activo ? 'checked' : ''} onchange="toggleActivo(${d.id})">
          <span class="toggle-slider"></span>
        </label>
      </td>
      <td style="display:flex;gap:4px;">
        <button class="btn btn-outline btn-sm" onclick="toast('Editando: ${d.nombre}')">✏️ Editar</button>
        <button class="btn btn-danger btn-sm" onclick="eliminarDiseno(${d.id})">🗑</button>
      </td>`);
    tb.appendChild(tr);
  });
}

function filterDisenos(btn, cat) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderDisenos(cat);
}

function renderCategorias() {
  const counts = {};
  DISENOS.forEach(d => counts[d.cat] = (counts[d.cat] || 0) + 1);

  const cats = [
    {id:'cumple', nombre:'Cumpleaños', icono:'🎂', activa:true},
    {id:'boda',   nombre:'Bodas',       icono:'💍', activa:true},
    {id:'quince', nombre:'Quinceañera', icono:'✨', activa:true},
  ];

  const tb = document.getElementById('tb-cats');
  tb.innerHTML = cats.map(c => `
    <tr>
      <td>${c.icono} <strong>${c.nombre}</strong></td>
      <td>${counts[c.id] || 0} diseños</td>
      <td><span class="badge ${c.activa ? 'badge-green' : 'badge-gray'}">${c.activa ? '● Activa' : '● Inactiva'}</span></td>
      <td style="display:flex;gap:4px;">
        <button class="btn btn-ghost btn-sm" onclick="toast('Editando: ${c.nombre}')">✏️</button>
        <button class="btn btn-danger btn-sm" onclick="toast('Eliminada: ${c.nombre}')">🗑</button>
      </td>
    </tr>`).join('');

  const stats = document.getElementById('cat-stats');
  stats.innerHTML = cats.map(c => {
    const n = counts[c.id] || 0;
    const pct = Math.round((n / DISENOS.length) * 100);
    return `
      <div>
        <div style="display:flex;justify-content:space-between;margin-bottom:5px;font-size:13px;">
          <span>${c.icono} ${c.nombre}</span><strong>${n} diseños · ${pct}%</strong>
        </div>
        <div style="background:var(--bg);border-radius:4px;height:7px;overflow:hidden;">
          <div style="background:var(--accent);width:${pct}%;height:100%;border-radius:4px;transition:width .4s;"></div>
        </div>
      </div>`;
  }).join('');
}

function renderDonaciones() {
  const tb = document.getElementById('tb-don-full');
  tb.innerHTML = DONACIONES.map(d => `
    <tr>
      <td><strong>${d.nombre}</strong><br><span style="font-size:11px;color:var(--ink3)">${d.email}</span></td>
      <td><strong style="color:var(--success)">$${d.monto.toFixed(2)}</strong></td>
      <td style="font-size:12px">${d.diseno}</td>
      <td style="font-size:12px;color:var(--ink3)">${d.fecha}</td>
      <td><span class="badge badge-green">✓ ${d.estado}</span></td>
    </tr>`).join('');

  const rec = document.getElementById('don-recientes');
  rec.innerHTML = DONACIONES.slice(0,4).map(d => `
    <div class="donation-row">
      <div class="don-avatar">${d.nombre[0]}</div>
      <div class="don-info">
        <div class="don-name">${d.nombre}</div>
        <div class="don-meta">${d.diseno} · ${d.fecha}</div>
      </div>
      <div class="don-amount">$${d.monto.toFixed(2)}</div>
    </div>`).join('');
}

// ═══════════════════════════════════════════════════
// ACCIONES
// ═══════════════════════════════════════════════════
function toggleActivo(id) {
  const d = DISENOS.find(x => x.id === id);
  if (d) {
    d.activo = !d.activo;
    toast((d.activo ? '✅ Activado: ' : '⏸ Desactivado: ') + d.nombre);
  }
}

function eliminarDiseno(id) {
  const idx = DISENOS.findIndex(x => x.id === id);
  if (idx > -1) {
    const n = DISENOS[idx].nombre;
    DISENOS.splice(idx, 1);
    renderDisenos();
    toast('🗑 Eliminado: ' + n);
    document.getElementById('nb-disenos').textContent = DISENOS.length;
  }
}

// ═══════════════════════════════════════════════════
// NUEVO DISEÑO - CAMPOS
// ═══════════════════════════════════════════════════
let camposCounter = 0;
function addCampo(label='', texto='', x=210, y=200, size=32) {
  const id = 'campo_' + camposCounter++;
  const row = document.createElement('div');
  row.className = 'campo-row';
  row.id = id;
  row.innerHTML = `
    <input type="text" placeholder="Ej: Nombre" value="${label}" oninput="updatePreview()">
    <input type="text" placeholder="Texto" value="${texto}" oninput="updatePreview()">
    <input type="number" value="${x}" min="0" max="420" oninput="updatePreview()">
    <input type="number" value="${y}" min="0" max="560" oninput="updatePreview()">
    <input type="number" value="${size}" min="8" max="100" oninput="updatePreview()">
    <button class="btn btn-ghost btn-sm" onclick="document.getElementById('${id}').remove(); updatePreview()">✕</button>`;
  document.getElementById('campos-list').appendChild(row);
  updatePreview();
}

function updatePreview() {
  const cv = document.getElementById('preview-canvas');
  const ctx = cv.getContext('2d');
  const scale = 280 / 420;
  ctx.clearRect(0, 0, 280, 373);
  ctx.fillStyle = '#2a1850';
  ctx.fillRect(0, 0, 280, 373);

  const rows = document.querySelectorAll('.campo-row');
  rows.forEach(row => {
    const inputs = row.querySelectorAll('input');
    const texto = inputs[1].value;
    const x = parseFloat(inputs[2].value) * scale;
    const y = parseFloat(inputs[3].value) * scale;
    const size = parseFloat(inputs[4].value) * scale;
    ctx.fillStyle = '#ffffff';
    ctx.font = `${Math.round(size)}px "Playfair Display", serif`;
    ctx.textAlign = 'center';
    ctx.fillText(texto || inputs[0].value || '...', x, y);
  });
}

function previewDiseno() { toast('👁 Abriendo vista previa en el editor...'); }

function guardarDiseno() {
  const nombre = document.getElementById('f-nombre').value.trim();
  const cat = document.getElementById('f-cat').value;
  if (!nombre) { toast('⚠️ Ingresa el nombre del diseño'); return; }
  if (!cat) { toast('⚠️ Selecciona una categoría'); return; }
  const newId = Math.max(...DISENOS.map(d => d.id)) + 1;
  DISENOS.unshift({ id: newId, nombre, cat, campos: document.querySelectorAll('.campo-row').length, descargas: 0, activo: document.getElementById('f-activo').checked, color: '#1a2a4a' });
  document.getElementById('nb-disenos').textContent = DISENOS.length;
  toast('✅ Diseño "' + nombre + '" guardado');

  // Reset form
  document.getElementById('f-nombre').value = '';
  document.getElementById('f-cat').value = '';
  document.getElementById('campos-list').innerHTML = '';
  document.getElementById('img-preview').style.display = 'none';
  camposCounter = 0;
  addCampo('Título','¡Feliz Cumpleaños!',210,140,36);
  addCampo('Nombre','Rafael',210,210,48);

  setTimeout(() => navTo(null,'disenos'), 600);
}

// ═══════════════════════════════════════════════════
// UPLOAD
// ═══════════════════════════════════════════════════
function dzOver(e) { e.preventDefault(); document.getElementById('upload-zone').classList.add('over'); }
function dzLeave(e) { document.getElementById('upload-zone').classList.remove('over'); }
function dzDrop(e) {
  e.preventDefault();
  document.getElementById('upload-zone').classList.remove('over');
  const file = e.dataTransfer.files[0];
  if (file) previewFile(file);
}
function fileSelected(input) { if (input.files[0]) previewFile(input.files[0]); }
function previewFile(file) {
  if (!file.type.startsWith('image/')) { toast('⚠️ Solo imágenes JPG, PNG o WEBP'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    document.getElementById('img-preview-el').src = e.target.result;
    document.getElementById('img-preview').style.display = 'block';
    document.getElementById('img-meta').textContent = file.name + ' · ' + (file.size / 1024).toFixed(1) + ' KB';
    toast('✅ Imagen cargada: ' + file.name);
    updatePreview();
  };
  reader.readAsDataURL(file);
}

// ═══════════════════════════════════════════════════
// MODAL CATEGORÍA
// ═══════════════════════════════════════════════════
function showModalCat() { document.getElementById('modal-cat').classList.add('show'); }
function closeModalCat() { document.getElementById('modal-cat').classList.remove('show'); }
function saveCat() {
  const nombre = document.getElementById('cat-nombre').value.trim();
  if (!nombre) { toast('⚠️ Escribe el nombre'); return; }
  toast('✅ Categoría "' + nombre + '" creada');
  closeModalCat();
  document.getElementById('cat-nombre').value = '';
  document.getElementById('cat-icono').value = '';
  document.getElementById('cat-desc').value = '';
}
document.getElementById('modal-cat').addEventListener('click', e => { if (e.target === e.currentTarget) closeModalCat(); });

// ═══════════════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════════════
let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.style.transform = 'translateY(0)';
  el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.transform = 'translateY(80px)';
    el.style.opacity = '0';
  }, 2800);
}

// ═══════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════
window.onload = function() {
  renderDashboard();
  renderDisenos();
  renderCategorias();
  renderDonaciones();
  addCampo('Título', '¡Feliz Cumpleaños!', 210, 140, 36);
  addCampo('Nombre', 'Rafael', 210, 210, 48);
  addCampo('Fecha', '15 de Marzo', 210, 280, 18);
};