/* =====================================================
   NEXCAP — auth.js
   Autenticación y Control de Acceso
   ===================================================== */

// Credenciales del administrador (hardcoded por seguridad de MVP)
const ADMIN_CREDS = {
  usuario: 'adminsec',
  password: 'securitas2026',
  nombre: 'Administrador NEXCAP',
  perfil: 'administrador'
};

/**
 * Inicializa el localStorage con datos desde content.json si está vacío
 */
async function inicializarDatos() {
  if (!localStorage.getItem('nexcap_inicializado')) {
    try {
      const resp = await fetch('./data/content.json');
      const data = await resp.json();
      localStorage.setItem('nexcap_usuarios', JSON.stringify(data.users));
      localStorage.setItem('nexcap_actividades', JSON.stringify(data.actividades));
      localStorage.setItem('nexcap_materiales', JSON.stringify(data.materiales));
      localStorage.setItem('nexcap_marco_legal', JSON.stringify(data.marcoLegal));
      localStorage.setItem('nexcap_glosario', JSON.stringify(data.glosario));
      localStorage.setItem('nexcap_recursos', JSON.stringify(data.recursos));
      localStorage.setItem('nexcap_media', JSON.stringify(data.media));
      localStorage.setItem('nexcap_instalaciones', JSON.stringify(data.instalaciones));
      localStorage.setItem('nexcap_inicializado', 'true');
    } catch (e) {
      // Si fetch falla (archivo local), usar datos por defecto
      console.warn('No se pudo cargar content.json, usando localStorage existente:', e);
      if (!localStorage.getItem('nexcap_usuarios')) {
        localStorage.setItem('nexcap_usuarios', JSON.stringify(getDatosDefecto().users));
        localStorage.setItem('nexcap_actividades', JSON.stringify(getDatosDefecto().actividades));
        localStorage.setItem('nexcap_materiales', JSON.stringify(getDatosDefecto().materiales));
        localStorage.setItem('nexcap_marco_legal', JSON.stringify(getDatosDefecto().marcoLegal));
        localStorage.setItem('nexcap_glosario', JSON.stringify(getDatosDefecto().glosario));
        localStorage.setItem('nexcap_recursos', JSON.stringify(getDatosDefecto().recursos));
        localStorage.setItem('nexcap_media', JSON.stringify(getDatosDefecto().media));
        localStorage.setItem('nexcap_instalaciones', JSON.stringify(getDatosDefecto().instalaciones));
      }
      localStorage.setItem('nexcap_inicializado', 'true');
    }
  }
}

/**
 * Datos por defecto en caso de que fetch no funcione
 */
function getDatosDefecto() {
  return {
    users: [
      { id: 'u001', rut: '12972575-3', password: 'securitas1234', nombre: 'Juan Carlos Pérez Vega', perfil: 'guardia', instalacion: 'Mall Arauco Concepción', activo: true, progreso: {} },
      { id: 'u002', rut: '15876543-2', password: 'securitas1234', nombre: 'María Soledad Torres', perfil: 'supervisor', instalacion: 'Hospital Regional', activo: true, progreso: {} }
    ],
    actividades: [],
    materiales: [],
    marcoLegal: [],
    glosario: [],
    recursos: [],
    media: [],
    instalaciones: ['Mall Arauco Concepción', 'Hospital Regional de Concepción', 'Terminal Pesquero de Coronel', 'General (Todas las instalaciones)']
  };
}

/**
 * Intenta autenticar al usuario con RUT/contraseña
 * Devuelve objeto de sesión o null
 */
function autenticarUsuario(rut, password) {
  const usuarios = JSON.parse(localStorage.getItem('nexcap_usuarios') || '[]');
  const user = usuarios.find(u => u.rut === rut && u.password === password && u.activo);
  return user || null;
}

/**
 * Intenta autenticar al administrador
 */
function autenticarAdmin(usuario, password) {
  if (usuario === ADMIN_CREDS.usuario && password === ADMIN_CREDS.password) {
    return ADMIN_CREDS;
  }
  return null;
}

/**
 * Guarda la sesión actual en sessionStorage
 */
function guardarSesion(userData) {
  sessionStorage.setItem('nexcap_sesion', JSON.stringify(userData));
  sessionStorage.setItem('nexcap_sesion_ts', Date.now().toString());
}

/**
 * Obtiene la sesión actual
 */
function obtenerSesion() {
  const raw = sessionStorage.getItem('nexcap_sesion');
  if (!raw) return null;
  // Expiración 8 horas
  const ts = parseInt(sessionStorage.getItem('nexcap_sesion_ts') || '0');
  if (Date.now() - ts > 8 * 60 * 60 * 1000) {
    cerrarSesion();
    return null;
  }
  return JSON.parse(raw);
}

/**
 * Cierra la sesión
 */
function cerrarSesion() {
  sessionStorage.removeItem('nexcap_sesion');
  sessionStorage.removeItem('nexcap_sesion_ts');
  window.location.href = './index.html';
}

/**
 * Protege una página: redirige si no hay sesión con el perfil correcto
 * @param {'usuario'|'administrador'} perfilRequerido
 */
function protegerPagina(perfilRequerido) {
  const sesion = obtenerSesion();
  if (!sesion) {
    window.location.href = './index.html';
    return null;
  }
  if (perfilRequerido === 'administrador' && sesion.perfil !== 'administrador') {
    window.location.href = './dashboard-user.html';
    return null;
  }
  if (perfilRequerido === 'usuario' && sesion.perfil === 'administrador') {
    window.location.href = './dashboard-admin.html';
    return null;
  }
  return sesion;
}

/**
 * Inicializa el sidebar con datos del usuario actual
 */
function inicializarSidebar(sesion) {
  // Nombre en sidebar
  const nameEl = document.getElementById('sidebar-user-name');
  const roleEl = document.getElementById('sidebar-user-role');
  const avatarEl = document.getElementById('sidebar-user-avatar');
  const instalEl = document.getElementById('topbar-instalacion');

  if (nameEl) nameEl.textContent = sesion.nombre || sesion.usuario;
  if (roleEl) {
    roleEl.textContent = sesion.perfil === 'administrador' ? 'Administrador' :
                         sesion.perfil === 'supervisor' ? 'Supervisor' : 'Guardia';
  }
  if (avatarEl) {
    const iniciales = (sesion.nombre || sesion.usuario)
      .split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
    avatarEl.textContent = iniciales;
  }
  if (instalEl) {
    instalEl.textContent = sesion.instalacion || 'Todas las instalaciones';
  }

  // Marcar nav item activo
  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-item').forEach(item => {
    const href = item.getAttribute('href') || item.getAttribute('data-href');
    if (href && href.includes(currentPage)) {
      item.classList.add('active');
    }
  });
}

/**
 * Muestra una notificación toast
 */
function mostrarToast(mensaje, tipo = 'info') {
  const iconos = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${tipo}`;
  toast.innerHTML = `<i class="fas ${iconos[tipo]}"></i> ${mensaje}`;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(10px)'; }, 2800);
  setTimeout(() => toast.remove(), 3200);
}

/**
 * Genera un ID único
 */
function generarId(prefijo = 'id') {
  return `${prefijo}${Date.now()}${Math.random().toString(36).substr(2, 5)}`;
}

/**
 * Formatea fecha en formato local chileno
 */
function formatearFecha(fechaStr) {
  if (!fechaStr) return '—';
  const d = new Date(fechaStr);
  return d.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// Inicializar datos al cargar cualquier página
document.addEventListener('DOMContentLoaded', () => {
  inicializarDatos();
});
