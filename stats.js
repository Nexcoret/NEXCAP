/* =====================================================
   NEXCAP — stats.js
   Lógica de Estadísticas del Panel Admin
   ===================================================== */

function cargarActividades() { return JSON.parse(localStorage.getItem('nexcap_actividades') || '[]'); }
function cargarUsuarios() { return JSON.parse(localStorage.getItem('nexcap_usuarios') || '[]'); }
function cargarMedia() { return JSON.parse(localStorage.getItem('nexcap_media') || '[]'); }
function cargarContenidoSeccion(seccion) {
  const llaves = { materiales: 'nexcap_materiales', marcoLegal: 'nexcap_marco_legal', glosario: 'nexcap_glosario', recursos: 'nexcap_recursos' };
  return JSON.parse(localStorage.getItem(llaves[seccion] || seccion) || '[]');
}

function renderEstadisticas() {
  const actividades = cargarActividades();
  const usuarios = cargarUsuarios();
  const media = cargarMedia();

  let totalAccesos = 0, totalCompletados = 0, sumaScores = 0, countScores = 0;
  usuarios.forEach(u => {
    const prog = JSON.parse(localStorage.getItem('nexcap_progreso_' + u.id) || '{}');
    Object.values(prog).forEach(p => {
      totalAccesos++;
      if (p.completado) totalCompletados++;
      if (p.score !== undefined) { sumaScores += p.score; countScores++; }
    });
  });
  const scorePromedio = countScores ? Math.round(sumaScores / countScores) : 0;
  const tasaCompletacion = totalAccesos ? Math.round(totalCompletados / totalAccesos * 100) : 0;

  const kpiEl = document.getElementById('kpiCards');
  if (kpiEl) {
    kpiEl.innerHTML = `
      <div class="col-6 col-xl-3"><div class="stat-card animate-fadein" style="--delay:0.1s">
        <div class="stat-icon" style="background:var(--rojo-light)"><i class="fas fa-users" style="color:var(--rojo)"></i></div>
        <div class="stat-info"><span class="stat-number">${usuarios.length}</span><span class="stat-label">Usuarios</span></div></div></div>
      <div class="col-6 col-xl-3"><div class="stat-card animate-fadein" style="--delay:0.2s">
        <div class="stat-icon" style="background:#e3f2fd"><i class="fas fa-flask" style="color:#1565c0"></i></div>
        <div class="stat-info"><span class="stat-number">${actividades.length}</span><span class="stat-label">Módulos activos</span></div></div></div>
      <div class="col-6 col-xl-3"><div class="stat-card animate-fadein" style="--delay:0.3s">
        <div class="stat-icon" style="background:#e8f5e9"><i class="fas fa-check-circle" style="color:#2e7d32"></i></div>
        <div class="stat-info"><span class="stat-number">${tasaCompletacion}%</span><span class="stat-label">Tasa completación</span></div></div></div>
      <div class="col-6 col-xl-3"><div class="stat-card animate-fadein" style="--delay:0.4s">
        <div class="stat-icon" style="background:#fff3e0"><i class="fas fa-star" style="color:#e65100"></i></div>
        <div class="stat-info"><span class="stat-number">${scorePromedio}%</span><span class="stat-label">Score promedio</span></div></div></div>`;
  }

  const actEl = document.getElementById('statsActividades');
  if (actEl) {
    if (actividades.length === 0) {
      actEl.innerHTML = '<p class="text-muted text-center py-4">Sin actividades creadas aún.</p>';
    } else {
      const accesosMap = {}, completadosMap = {};
      actividades.forEach(a => { accesosMap[a.id] = 0; completadosMap[a.id] = 0; });
      usuarios.forEach(u => {
        const prog = JSON.parse(localStorage.getItem('nexcap_progreso_' + u.id) || '{}');
        Object.entries(prog).forEach(([actId, p]) => {
          if (accesosMap[actId] !== undefined) { accesosMap[actId]++; if (p.completado) completadosMap[actId]++; }
        });
      });
      actEl.innerHTML = [...actividades].sort((a, b) => (accesosMap[b.id]||0) - (accesosMap[a.id]||0)).slice(0, 6).map(a => {
        const acc = accesosMap[a.id] || 0, comp = completadosMap[a.id] || 0;
        const pct = acc > 0 ? Math.round(comp / acc * 100) : 0;
        return `<div class="mb-3 pb-3 border-bottom">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <strong style="font-size:13px">${a.titulo}</strong><small class="text-muted">${acc} accesos</small>
          </div>
          <div class="progress" style="height:6px"><div class="progress-bar bg-success" style="width:${pct}%"></div></div>
          <small class="text-muted">${pct}% completación</small></div>`;
      }).join('');
    }
  }

  const formEl = document.getElementById('statsFormatos');
  if (formEl) {
    const formatosUsos = { evaluacion: 0, flashcards: 0, leccion: 0, infografia: 0, podcast: 0 };
    usuarios.forEach(u => {
      const prog = JSON.parse(localStorage.getItem('nexcap_progreso_' + u.id) || '{}');
      Object.values(prog).forEach(p => { if (p.formato && formatosUsos[p.formato] !== undefined) formatosUsos[p.formato]++; });
    });
    const total = Object.values(formatosUsos).reduce((a, b) => a + b, 0) || 1;
    const nombres = { evaluacion: 'Evaluación', flashcards: 'Flashcards', leccion: 'Lección', infografia: 'Infografía', podcast: 'Podcast' };
    const iconos = { evaluacion: 'fa-circle-question', flashcards: 'fa-clone', leccion: 'fa-book-open', infografia: 'fa-diagram-project', podcast: 'fa-headphones' };
    formEl.innerHTML = Object.entries(formatosUsos).sort((a,b)=>b[1]-a[1]).map(([f, usos]) => {
      const pct = Math.round(usos / total * 100);
      return `<div class="mb-3">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <span style="font-size:13px;font-weight:600"><i class="fas ${iconos[f]} me-2 text-danger"></i>${nombres[f]}</span>
          <small class="text-muted">${usos > 0 ? usos + ' usos' : 'Sin datos'}</small>
        </div>
        <div class="progress" style="height:8px">
          <div class="progress-bar bg-danger" style="width:${usos>0?pct:5}%;opacity:${usos>0?1:0.3}"></div>
        </div></div>`;
    }).join('');
  }

  const usrEl = document.getElementById('statsUsuarios');
  if (usrEl) {
    if (usuarios.length === 0) { usrEl.innerHTML = '<p class="text-muted text-center py-4">Sin usuarios registrados.</p>'; }
    else {
      usrEl.innerHTML = `<div class="table-responsive"><table class="table nexcap-table">
        <thead><tr><th>Usuario</th><th>Perfil</th><th>Completados</th><th>Score</th></tr></thead><tbody>
        ${usuarios.map(u => {
          const prog = JSON.parse(localStorage.getItem('nexcap_progreso_' + u.id) || '{}');
          const comp = Object.values(prog).filter(p=>p.completado).length;
          const scores = Object.values(prog).filter(p=>p.score!==undefined).map(p=>p.score);
          const avg = scores.length ? Math.round(scores.reduce((a,b)=>a+b,0)/scores.length) : null;
          return `<tr><td><div class="d-flex align-items-center gap-2">
            <div class="li-avatar" style="width:30px;height:30px;font-size:12px">${u.nombre.charAt(0)}</div>
            <span style="font-size:13px">${u.nombre}</span></div></td>
            <td><span class="badge ${u.perfil==='supervisor'?'bg-warning text-dark':'bg-secondary'}">${u.perfil||'guardia'}</span></td>
            <td><span class="fw-bold">${comp}</span><small class="text-muted">/${actividades.length}</small>
              <div class="progress mt-1" style="height:4px;width:80px">
                <div class="progress-bar bg-success" style="width:${actividades.length>0?Math.round(comp/actividades.length*100):0}%"></div>
              </div></td>
            <td>${avg!==null?`<span class="badge bg-success">${avg}%</span>`:'<span class="text-muted">—</span>'}</td></tr>`;
        }).join('')}
        </tbody></table></div>`;
    }
  }

  const contEl = document.getElementById('statsContenido');
  if (contEl) {
    const secciones = [
      { label: 'Módulos didácticos', icon: 'fa-flask', count: actividades.length, color: 'var(--rojo)' },
      { label: 'Material de apoyo', icon: 'fa-folder-open', count: cargarContenidoSeccion('materiales').length, color: '#1565c0' },
      { label: 'Marco legal', icon: 'fa-scale-balanced', count: cargarContenidoSeccion('marcoLegal').length, color: '#2e7d32' },
      { label: 'Glosario', icon: 'fa-book', count: cargarContenidoSeccion('glosario').length, color: '#e65100' },
      { label: 'Recursos', icon: 'fa-download', count: cargarContenidoSeccion('recursos').length, color: '#6a1b9a' },
      { label: 'Videos y Podcasts', icon: 'fa-photo-film', count: media.length, color: '#00838f' }
    ];
    contEl.innerHTML = secciones.map(s => `
      <div class="d-flex align-items-center justify-content-between mb-3">
        <div class="d-flex align-items-center gap-2">
          <div style="width:34px;height:34px;background:rgba(0,0,0,0.05);border-radius:10px;display:flex;align-items:center;justify-content:center;color:${s.color}">
            <i class="fas ${s.icon}"></i>
          </div><span style="font-size:13px">${s.label}</span>
        </div>
        <span style="font-family:var(--fuente-titulo);font-size:22px;font-weight:700;color:${s.color}">${s.count}</span>
      </div>`).join('');
  }
}

window.renderEstadisticas = renderEstadisticas;
