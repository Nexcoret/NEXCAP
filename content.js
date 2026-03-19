/* =====================================================
   NEXCAP — content.js
   Carga y Renderizado Dinámico de Contenido
   ===================================================== */

/**
 * Renderiza el listado de materiales de apoyo
 */
function renderMateriales(contenedor) {
  const items = cargarContenidoSeccion('materiales').filter(i => i.activo !== false);
  if (!items.length) {
    contenedor.innerHTML = `<div class="text-center" style="padding:48px;color:var(--gris-claro)">
      <i class="fas fa-folder-open" style="font-size:48px;margin-bottom:16px;display:block"></i>
      No hay materiales disponibles aún.
    </div>`;
    return;
  }

  const categorias = [...new Set(items.map(i => i.categoria || 'General'))];

  contenedor.innerHTML = categorias.map(cat => {
    const catItems = items.filter(i => (i.categoria || 'General') === cat);
    return `
      <div class="mb-4">
        <h3 style="font-family:var(--fuente-titulo);font-size:14px;font-weight:700;letter-spacing:1px;
          text-transform:uppercase;color:var(--gris-claro);margin-bottom:16px;padding-bottom:8px;
          border-bottom:1px solid rgba(0,0,0,0.08)">${cat}</h3>
        <div style="display:flex;flex-direction:column;gap:12px">
          ${catItems.map(item => `
            <div class="card fade-in-up" style="cursor:pointer" onclick="mostrarMaterial('${item.id}')">
              <div class="card-body" style="padding:20px">
                <div class="d-flex align-center justify-between">
                  <div class="d-flex align-center gap-2">
                    <div style="width:40px;height:40px;background:rgba(204,0,0,0.08);border-radius:10px;
                      display:flex;align-items:center;justify-content:center;color:var(--rojo);font-size:18px">
                      <i class="fas fa-file-alt"></i>
                    </div>
                    <div>
                      <div style="font-family:var(--fuente-titulo);font-size:15px;font-weight:600">${item.titulo}</div>
                      <div style="font-size:12px;color:var(--gris-claro)">${item.instalacion || 'Todas las instalaciones'}</div>
                    </div>
                  </div>
                  <i class="fas fa-chevron-right" style="color:var(--gris-claro)"></i>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }).join('');

  // Guardar ref de materiales globalmente
  window._materialesData = items;
}

function mostrarMaterial(id) {
  const items = window._materialesData || cargarContenidoSeccion('materiales');
  const item = items.find(i => i.id === id);
  if (!item) return;

  const html = `
    <div class="modal-overlay" id="modal-formulario" onclick="event.target===this&&cerrarModal()">
      <div class="modal-box" style="max-width:760px">
        <div class="modal-header">
          <h3 class="modal-title">${item.titulo}</h3>
          <button class="modal-close" onclick="cerrarModal()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div class="badge badge-rojo mb-3">${item.categoria || 'General'}</div>
          <div class="leccion-seccion" style="margin:0">
            ${parsearMarkdown(item.contenido || 'Contenido no disponible.')}
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="cerrarModal()">Cerrar</button>
        </div>
      </div>
    </div>`;

  abrirModal(html);
}

/**
 * Renderiza el marco legal
 */
function renderMarcoLegal(contenedor) {
  const items = cargarContenidoSeccion('marcoLegal').filter(i => i.activo !== false);
  if (!items.length) {
    contenedor.innerHTML = `<div class="text-center" style="padding:48px;color:var(--gris-claro)">
      <i class="fas fa-balance-scale" style="font-size:48px;margin-bottom:16px;display:block"></i>
      No hay contenido legal disponible.
    </div>`;
    return;
  }

  contenedor.innerHTML = items.map((item, i) => `
    <div class="card fade-in-up delay-${Math.min(i+1,5)} mb-3">
      <div class="card-header" style="cursor:pointer" onclick="this.parentElement.querySelector('.marco-body').classList.toggle('hidden')">
        <div>
          <div class="card-title">${item.titulo}</div>
          <div style="font-size:12px;color:var(--gris-claro);margin-top:3px">
            <span class="badge badge-rojo">${item.tipo || 'Legal'}</span>
            <span style="margin-left:8px">${formatearFecha(item.fechaCreacion)}</span>
          </div>
        </div>
        <i class="fas fa-chevron-down" style="color:var(--gris-claro);transition:var(--transicion)"></i>
      </div>
      <div class="marco-body card-body">
        ${parsearMarkdown(item.contenido || '')}
      </div>
    </div>`).join('');
}

/**
 * Renderiza el glosario
 */
function renderGlosario(contenedor) {
  const items = cargarContenidoSeccion('glosario');
  if (!items.length) {
    contenedor.innerHTML = `<div class="text-center" style="padding:48px;color:var(--gris-claro)">
      <i class="fas fa-book" style="font-size:48px;margin-bottom:16px;display:block"></i>
      El glosario está vacío.
    </div>`;
    return;
  }

  const letras = [...new Set(items.map(i => i.termino[0].toUpperCase()))].sort();
  const categorias = [...new Set(items.map(i => i.categoria || 'General'))];

  let filtroHTML = `
    <div class="d-flex gap-2 flex-wrap mb-3">
      <button class="btn btn-sm btn-primary" onclick="filtrarGlosario('todos')">Todos</button>
      ${categorias.map(cat => `
        <button class="btn btn-sm btn-secondary" onclick="filtrarGlosario('${cat}')">${cat}</button>
      `).join('')}
    </div>`;

  const itemsHTML = items.map(item => `
    <div class="glosario-item" data-categoria="${item.categoria || 'General'}" style="padding:16px;border-bottom:1px solid rgba(0,0,0,0.06)">
      <div class="d-flex align-center gap-3">
        <div style="width:36px;height:36px;background:rgba(204,0,0,0.08);border-radius:8px;
          display:flex;align-items:center;justify-content:center;font-family:var(--fuente-titulo);
          font-weight:700;color:var(--rojo);font-size:16px;flex-shrink:0">
          ${item.termino[0].toUpperCase()}
        </div>
        <div>
          <div style="font-family:var(--fuente-titulo);font-size:16px;font-weight:600;color:var(--negro)">${item.termino}</div>
          <div style="font-size:13px;color:var(--gris-medio);margin-top:3px">${item.definicion}</div>
          <span class="badge badge-gris mt-1">${item.categoria || 'General'}</span>
        </div>
      </div>
    </div>`).join('');

  contenedor.innerHTML = `
    ${filtroHTML}
    <div class="card">${itemsHTML}</div>`;

  window.filtrarGlosario = (cat) => {
    document.querySelectorAll('.glosario-item').forEach(el => {
      el.style.display = (cat === 'todos' || el.dataset.categoria === cat) ? '' : 'none';
    });
  };
}

/**
 * Renderiza los recursos descargables
 */
function renderRecursos(contenedor) {
  const items = cargarContenidoSeccion('recursos').filter(i => i.activo !== false);
  if (!items.length) {
    contenedor.innerHTML = `<div class="text-center" style="padding:48px;color:var(--gris-claro)">
      <i class="fas fa-download" style="font-size:48px;margin-bottom:16px;display:block"></i>
      No hay recursos disponibles.
    </div>`;
    return;
  }

  const iconosPorTipo = {
    'PDF': 'fa-file-pdf', 'Word': 'fa-file-word', 'Excel': 'fa-file-excel',
    'Imagen': 'fa-file-image', 'default': 'fa-file-download'
  };

  contenedor.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px">
      ${items.map((item, i) => {
        const icono = iconosPorTipo[item.tipo] || iconosPorTipo.default;
        return `
          <div class="card fade-in-up delay-${Math.min(i+1,5)}">
            <div class="card-body">
              <div class="d-flex align-center gap-3 mb-3">
                <div style="width:48px;height:48px;background:rgba(204,0,0,0.08);border-radius:12px;
                  display:flex;align-items:center;justify-content:center;color:var(--rojo);font-size:22px">
                  <i class="fas ${icono}"></i>
                </div>
                <div>
                  <div style="font-family:var(--fuente-titulo);font-size:15px;font-weight:600">${item.titulo}</div>
                  <div class="badge badge-gris">${item.tipo || 'Archivo'}</div>
                </div>
              </div>
              <p style="font-size:13px;color:var(--gris-claro);margin-bottom:16px">${item.descripcion || ''}</p>
              <a href="${item.url || '#'}" target="_blank" class="btn btn-primary btn-sm w-100">
                <i class="fas fa-download"></i> Descargar
              </a>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

/**
 * Renderiza la sección de media (videos y podcasts)
 */
function renderMedia(contenedor, filtroCategoria = null, filtroInstalacion = null) {
  const items = cargarMedia().filter(i => i.activo !== false);
  const filtrados = items.filter(item => {
    if (filtroCategoria && item.categoria !== filtroCategoria) return false;
    if (filtroInstalacion && item.instalacion !== filtroInstalacion) return false;
    return true;
  });

  if (!filtrados.length) {
    contenedor.innerHTML = `<div class="text-center" style="padding:48px;color:var(--gris-claro)">
      <i class="fas fa-play-circle" style="font-size:48px;margin-bottom:16px;display:block"></i>
      No hay contenido multimedia disponible.
    </div>`;
    return;
  }

  const categorias = [...new Set(items.map(i => i.categoria))];
  const instals = [...new Set(items.map(i => i.instalacion).filter(Boolean))];

  contenedor.innerHTML = `
    <div class="d-flex gap-2 flex-wrap mb-3">
      <button class="btn btn-sm btn-primary" onclick="window._renderMediaFiltro(null, null)">Todos</button>
      ${categorias.map(c => `<button class="btn btn-sm btn-secondary" onclick="window._renderMediaFiltro('${c}', null)">${c}</button>`).join('')}
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px">
      ${filtrados.map((item, i) => {
        const plataformaIcono = {
          youtube: '🎬', vimeo: '🎬', spotify: '🎧', soundcloud: '🎵',
          audio_directo: '🎵', video_directo: '🎬', otro: '📺'
        }[item.plataforma] || '📺';

        return `
          <div class="media-card fade-in-up delay-${Math.min(i+1,5)}">
            <div class="media-thumbnail" onclick="reproducirMedia('${item.id}')">
              <div class="media-play-icon">${plataformaIcono}</div>
              <span class="media-type-badge badge ${item.tipo==='audio'?'badge-azul':'badge-rojo'}">
                <i class="fas fa-${item.tipo==='audio'?'headphones':'play'}"></i>
                ${item.tipo === 'audio' ? 'Audio' : 'Video'}
              </span>
            </div>
            <div class="media-info">
              <div class="media-title">${item.titulo}</div>
              <div class="media-desc mb-2">${item.descripcion || ''}</div>
              <div class="d-flex align-center justify-between">
                <span class="badge badge-gris">${item.categoria || 'General'}</span>
                <button class="btn btn-primary btn-sm" onclick="reproducirMedia('${item.id}')">
                  <i class="fas fa-play"></i> Reproducir
                </button>
              </div>
            </div>
          </div>`;
      }).join('')}
    </div>`;

  window._renderMediaFiltro = (cat, inst) => renderMedia(contenedor, cat, inst);
  window._mediaData = items;
}

function reproducirMedia(id) {
  const items = window._mediaData || cargarMedia();
  const item = items.find(i => i.id === id);
  if (!item) return;

  const embedHTML = generarEmbedMedia(item.url);
  const html = `
    <div class="modal-overlay" id="modal-formulario" onclick="event.target===this&&cerrarModal()">
      <div class="modal-box" style="max-width:760px">
        <div class="modal-header">
          <h3 class="modal-title">${item.titulo}</h3>
          <button class="modal-close" onclick="cerrarModal()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
          <div style="border-radius:12px;overflow:hidden;margin-bottom:16px">${embedHTML}</div>
          <p style="font-size:14px;color:var(--gris-medio)">${item.descripcion || ''}</p>
          <div class="d-flex gap-2 flex-wrap mt-2">
            <span class="badge badge-gris">${item.categoria || 'General'}</span>
            <span class="badge badge-gris">${item.instalacion || 'Todas'}</span>
          </div>
        </div>
        <div class="modal-footer">
          <a href="${item.url}" target="_blank" class="btn btn-outline btn-sm">
            <i class="fas fa-external-link-alt"></i> Abrir original
          </a>
          <button class="btn btn-secondary" onclick="cerrarModal()">Cerrar</button>
        </div>
      </div>
    </div>`;
  abrirModal(html);
}

/**
 * Parsea markdown básico a HTML
 */
function parsearMarkdown(texto) {
  if (!texto) return '';
  return texto
    .replace(/^## (.+)$/gm, '<h2 class="leccion-h2">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 class="leccion-h3">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, '<ul class="leccion-ul">$&</ul>')
    .replace(/\n\n/g, '</p><p class="leccion-p">')
    .replace(/^(?!<[hlu])/gm, '')
    .replace(/\n/g, '<br>')
    || `<p class="leccion-p">${texto}</p>`;
}

// Exportar
window.renderMateriales = renderMateriales;
window.renderMarcoLegal = renderMarcoLegal;
window.renderGlosario = renderGlosario;
window.renderRecursos = renderRecursos;
window.renderMedia = renderMedia;
window.reproducirMedia = reproducirMedia;
window.parsearMarkdown = parsearMarkdown;
window.mostrarMaterial = mostrarMaterial;
