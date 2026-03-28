// ──────────────────────────────────────────────────────────
// Toggle ver/ocultar contraseña
// ──────────────────────────────────────────────────────────
function togglePw() {
  const input = document.getElementById('password');
  const eye   = document.getElementById('pw-eye');
  if (input.type === 'password') {
    input.type = 'text';
    eye.textContent = '🙈';
  } else {
    input.type = 'password';
    eye.textContent = '👁';
  }
}

// ──────────────────────────────────────────────────────────
// Mostrar error
// ──────────────────────────────────────────────────────────
function mostrarError(msg) {
  const el = document.getElementById('error-msg');
  document.getElementById('error-text').textContent = msg;
  el.classList.remove('show');
  void el.offsetWidth; // forzar reflow para reiniciar animación shake
  el.classList.add('show');

  // Marcar campos con error
  document.getElementById('usuario').classList.add('error-field');
  document.getElementById('password').classList.add('error-field');
}

function ocultarError() {
  document.getElementById('error-msg').classList.remove('show');
  document.getElementById('usuario').classList.remove('error-field');
  document.getElementById('password').classList.remove('error-field');
}

// Quitar error al escribir
['usuario','password'].forEach(id => {
  document.getElementById(id).addEventListener('input', ocultarError);
});

// ──────────────────────────────────────────────────────────
// Estado del botón durante carga
// ──────────────────────────────────────────────────────────
function setLoading(loading) {
  const btn     = document.getElementById('btn-login');
  const spinner = document.getElementById('spinner');
  const text    = document.getElementById('btn-text');
  const arrow   = document.getElementById('btn-arrow');

  btn.disabled = loading;
  spinner.style.display = loading ? 'block' : 'none';
  text.textContent = loading ? 'Verificando...' : 'Ingresar al panel';
  arrow.style.display = loading ? 'none' : 'inline';
}

// ──────────────────────────────────────────────────────────
// Manejo del submit
// ──────────────────────────────────────────────────────────
async function handleLogin(e) {
  e.preventDefault();
  ocultarError();

  const usuario  = document.getElementById('usuario').value.trim();
  const password = document.getElementById('password').value;
  const remember = document.getElementById('remember').checked;

  // Validación básica en cliente
  if (!usuario) {
    mostrarError('Ingresa tu nombre de usuario');
    document.getElementById('usuario').focus();
    return;
  }
  if (!password) {
    mostrarError('Ingresa tu contraseña');
    document.getElementById('password').focus();
    return;
  }

  setLoading(true);

  try {
    // ── Llamada real al backend PHP ──────────────────────
    // Usa ruta relativa directa al .php (sin depender del .htaccess)
    const base = window.location.pathname.replace(/\/[^/]*$/, '/');
    const resp = await fetch(base + 'api/auth.php?accion=login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, password }),
      credentials: 'include',
    });

    const data = await resp.json();

    if (!resp.ok) {
      // El servidor devolvió 401 u otro error
      mostrarError(data.error || 'Credenciales incorrectas');
      setLoading(false);
      return;
    }

    // ── Login exitoso ────────────────────────────────────
    // Guardar usuario en sessionStorage para mostrarlo en el panel
    sessionStorage.setItem('admin_usuario', data.usuario || usuario);
    if (remember) {
      localStorage.setItem('admin_usuario_hint', usuario);
    }

    // Animación de éxito antes de redirigir
    const btn = document.getElementById('btn-login');
    btn.style.background = '#15803d';
    document.getElementById('btn-text').textContent = '¡Acceso concedido!';
    document.getElementById('btn-arrow').textContent = '✓';

    setTimeout(() => {
      window.location.href = 'admin-panel.html';
    }, 700);

  } catch (err) {
    // Error de red (servidor caído, sin conexión, etc.)
    mostrarError('No se pudo conectar al servidor. Verifica tu conexión.');
    setLoading(false);
  }
}

// ──────────────────────────────────────────────────────────
// Pre-rellenar usuario si "Recordarme" estaba activo
// ──────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const hint = localStorage.getItem('admin_usuario_hint');
  if (hint) {
    document.getElementById('usuario').value = hint;
    document.getElementById('remember').checked = true;
    document.getElementById('password').focus();
  }

  // Si ya hay sesión activa, ir directo al panel
  const base2 = window.location.pathname.replace(/\/[^/]*$/, '/');
  fetch(base2 + 'api/auth.php?accion=me', { credentials: 'include' })
    .then(r => r.json())
    .then(d => {
      if (d.autenticado) {
        window.location.href = 'admin-panel.html';
      }
    })
    .catch(() => {}); // Ignorar si falla (demo sin backend)
});

// ──────────────────────────────────────────────────────────
// Olvidé contraseña (placeholder)
// ──────────────────────────────────────────────────────────
function forgotPassword(e) {
  e.preventDefault();
  alert('Para recuperar tu contraseña contacta al desarrollador del sistema.\n\nEn producción aquí iría un formulario de recuperación por email.');
}

// ──────────────────────────────────────────────────────────
// Demo: login con admin/admin123 sin backend
// (elimina este bloque cuando tengas el backend corriendo)
// ──────────────────────────────────────────────────────────
(function patchDemo() {
  const originalFetch = window.fetch;
  window.fetch = async function(url, opts) {
    const urlStr = typeof url === 'string' ? url : '';
    if (urlStr.includes('auth.php')) {
      const accion = new URL(urlStr, location.href).searchParams.get('accion');

      if (accion === 'login') {
        const body = JSON.parse(opts?.body || '{}');
        await new Promise(r => setTimeout(r, 900));
        if (body.usuario === 'admin' && body.password === 'admin123') {
          return { ok: true,  json: async () => ({ usuario: 'admin', mensaje: 'ok' }) };
        } else {
          return { ok: false, json: async () => ({ error: 'Usuario o contraseña incorrectos' }) };
        }
      }

      if (accion === 'me') {
        return { ok: false, json: async () => ({ autenticado: false }) };
      }
    }
    return originalFetch.apply(this, arguments);
  };
})();