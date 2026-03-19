/* =====================================================
   NEXCAP — formats.js
   Renderizado de los 5 Formatos Didácticos
   ===================================================== */

const Formatos = {

  /* ------------------------------------------------- */
  /* FORMATO 1: FLASHCARDS INTERACTIVAS                 */
  /* ------------------------------------------------- */
  renderFlashcards(contenedor, tarjetas, titulo) {
    let indice = 0;
    let volteada = false;
    const dominadas = new Set();
    const repaso = new Set();

    function renderTarjeta() {
      const t = tarjetas[indice];
      const pct = Math.round(((indice) / tarjetas.length) * 100);
      contenedor.innerHTML = `
        <div class="flashcard-container fade-in-up">
          <div class="flashcard-progress-info">
            <span><strong>${indice + 1}</strong> de <strong>${tarjetas.length}</strong> tarjetas</span>
            <div style="display:flex;gap:12px;font-size:12px">
              <span style="color:var(--acento-verde)"><i class="fas fa-check"></i> ${dominadas.size} dominadas</span>
              <span style="color:var(--acento-amarillo)"><i class="fas fa-redo"></i> ${repaso.size} a repasar</span>
            </div>
          </div>
          <div class="progress-bar-wrap mb-3">
            <div class="progress-bar-fill verde" style="width:${pct}%"></div>
          </div>
          <div class="flashcard-scene ${volteada ? 'flipped' : ''}" id="flashcard-scene">
            <div class="flashcard-inner">
              <div class="flashcard-face flashcard-front">
                <div>
                  <div class="card-label"><i class="fas fa-question-circle"></i> Pregunta</div>
                  <div class="card-text">${t.pregunta}</div>
                </div>
              </div>
              <div class="flashcard-face flashcard-back">
                <div>
                  <div class="card-label"><i class="fas fa-lightbulb"></i> Respuesta</div>
                  <div class="card-text">${t.respuesta}</div>
                </div>
              </div>
            </div>
          </div>
          <p class="flashcard-hint"><i class="fas fa-hand-point-up"></i> Haz clic en la tarjeta para voltearla</p>
          <div class="flashcard-actions">
            <button class="btn btn-lg btn-dominado" onclick="Formatos._fcDominado()" ${!volteada ? 'disabled' : ''}>
              <i class="fas fa-check"></i> Dominado
            </button>
            <button class="btn btn-lg btn-repaso" onclick="Formatos._fcRepaso()" ${!volteada ? 'disabled' : ''}>
              <i class="fas fa-redo"></i> Necesita repaso
            </button>
          </div>
          <div class="d-flex justify-center gap-2 mt-2">
            <button class="btn btn-secondary btn-sm" onclick="Formatos._fcAnterior()" ${indice === 0 ? 'disabled' : ''}>
              <i class="fas fa-arrow-left"></i> Anterior
            </button>
            <button class="btn btn-primary btn-sm" onclick="Formatos._fcSiguiente()">
              ${indice < tarjetas.length - 1 ? 'Siguiente <i class="fas fa-arrow-right"></i>' : 'Finalizar <i class="fas fa-flag"></i>'}
            </button>
          </div>
        </div>`;

      document.getElementById('flashcard-scene').addEventListener('click', () => {
        volteada = !volteada;
        renderTarjeta();
      });
    }

    // Exponer métodos al scope global temporalmente
    Formatos._fcDominado = () => { dominadas.add(indice); repaso.delete(indice); Formatos._fcSiguiente(); };
    Formatos._fcRepaso = () => { repaso.add(indice); dominadas.delete(indice); Formatos._fcSiguiente(); };
    Formatos._fcAnterior = () => { if (indice > 0) { indice--; volteada = false; renderTarjeta(); } };
    Formatos._fcSiguiente = () => {
      if (indice < tarjetas.length - 1) {
        indice++; volteada = false; renderTarjeta();
      } else {
        // Pantalla final
        const pctDom = Math.round((dominadas.size / tarjetas.length) * 100);
        contenedor.innerHTML = `
          <div class="text-center fade-in-up" style="padding:60px 20px">
            <div style="font-size:72px;margin-bottom:16px">${pctDom >= 80 ? '🎉' : '📚'}</div>
            <div class="resultado-score">${pctDom}%</div>
            <p style="font-size:18px;font-weight:600;color:var(--negro);margin:8px 0">
              ${pctDom >= 80 ? '¡Excelente dominio!' : pctDom >= 60 ? 'Buen progreso' : 'Sigue practicando'}
            </p>
            <p style="color:var(--gris-claro);margin-bottom:28px">
              ${dominadas.size} dominadas · ${repaso.size} para repasar · ${tarjetas.length - dominadas.size - repaso.size} sin clasificar
            </p>
            <div class="d-flex gap-2 justify-center flex-wrap">
              <button class="btn btn-primary" onclick="Formatos.renderFlashcards(document.getElementById('formato-contenido'), ${JSON.stringify(tarjetas).replace(/"/g, '&quot;')}, '')">
                <i class="fas fa-redo"></i> Repetir
              </button>
              <button class="btn btn-secondary" onclick="window.volverModulos && window.volverModulos()">
                <i class="fas fa-arrow-left"></i> Volver
              </button>
            </div>
          </div>`;
      }
    };

    renderTarjeta();
  },

  /* ------------------------------------------------- */
  /* FORMATO 2: LECCIÓN NARRATIVA                       */
  /* ------------------------------------------------- */
  renderLeccion(contenedor, secciones, titulo) {
    let seccionActual = 0;

    function renderSeccion() {
      const s = secciones[seccionActual];
      const pct = Math.round(((seccionActual + 1) / secciones.length) * 100);

      const contenidoHTML = (s.contenido || []).map(elem => {
        if (elem.tipo === 'parrafo') return `<p class="leccion-p">${elem.texto}</p>`;
        if (elem.tipo === 'subtitulo') return `<h3 class="leccion-h3">${elem.texto}</h3>`;
        if (elem.tipo === 'bullet') return `<li>${elem.texto}</li>`;
        if (elem.tipo === 'destacado') return `<div class="leccion-callout"><i class="fas fa-star"></i> ${elem.texto}</div>`;
        return '';
      }).reduce((acc, elem, i, arr) => {
        // Envolver bullets en <ul>
        if (elem.startsWith('<li>')) {
          if (i === 0 || !arr[i-1]?.startsWith('<li>')) acc += '<ul class="leccion-ul">';
          acc += elem;
          if (i === arr.length - 1 || !arr[i+1]?.startsWith('<li>')) acc += '</ul>';
        } else {
          if (i > 0 && arr[i-1]?.startsWith('<li>')) acc += '</ul>';
          acc += elem;
        }
        return acc;
      }, '');

      contenedor.innerHTML = `
        <div class="leccion-contenido fade-in">
          <div class="d-flex justify-between align-center mb-3">
            <div style="font-size:12px;color:var(--gris-claro)">
              Sección <strong>${seccionActual + 1}</strong> de <strong>${secciones.length}</strong>
            </div>
            <div style="font-size:12px;color:var(--rojo);font-weight:600">${pct}% completado</div>
          </div>
          <div class="progress-bar-wrap mb-3">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>
          <div class="leccion-seccion fade-in-up">
            <h2 class="leccion-h2">${s.titulo}</h2>
            ${contenidoHTML || `<p class="leccion-p">${s.contenido?.map?.(e=>e.texto).join(' ') || 'Contenido de esta sección.'}</p>`}
          </div>
          <div class="d-flex justify-between mt-3">
            <button class="btn btn-secondary" onclick="Formatos._lecAnterior()" ${seccionActual === 0 ? 'disabled' : ''}>
              <i class="fas fa-arrow-left"></i> Anterior
            </button>
            <button class="btn btn-primary" onclick="Formatos._lecSiguiente()">
              ${seccionActual < secciones.length - 1 ? 'Siguiente <i class="fas fa-arrow-right"></i>' : 'Completar <i class="fas fa-check"></i>'}
            </button>
          </div>
        </div>`;
    }

    Formatos._lecAnterior = () => { if (seccionActual > 0) { seccionActual--; renderSeccion(); } };
    Formatos._lecSiguiente = () => {
      if (seccionActual < secciones.length - 1) {
        seccionActual++; renderSeccion();
      } else {
        contenedor.innerHTML = `
          <div class="text-center fade-in-up" style="padding:60px 20px">
            <div style="font-size:64px;margin-bottom:16px">📖</div>
            <h2 style="font-family:var(--fuente-titulo);font-size:28px;margin-bottom:8px">¡Lección completada!</h2>
            <p style="color:var(--gris-claro);margin-bottom:28px">Has revisado todas las secciones del módulo</p>
            <div class="d-flex gap-2 justify-center">
              <button class="btn btn-outline" onclick="Formatos.renderLeccion(document.getElementById('formato-contenido'), ${JSON.stringify(secciones).replace(/"/g, '&quot;')}, '')">
                <i class="fas fa-redo"></i> Releer
              </button>
              <button class="btn btn-secondary" onclick="window.volverModulos && window.volverModulos()">
                <i class="fas fa-arrow-left"></i> Volver
              </button>
            </div>
          </div>`;
      }
    };

    renderSeccion();
  },

  /* ------------------------------------------------- */
  /* FORMATO 3: INFOGRAFÍA / TIMELINE                   */
  /* ------------------------------------------------- */
  renderInfografia(contenedor, items, titulo) {
    const itemsHTML = items.map((item, i) => `
      <div class="timeline-item fade-in-up delay-${Math.min(i+1,5)}">
        <div class="timeline-content" onclick="this.classList.toggle('expanded')">
          <div class="timeline-title">${item.titulo}</div>
          <div class="timeline-desc">${item.descripcion}</div>
          ${item.detalle ? `<div class="timeline-detail">${item.detalle}</div>` : ''}
          ${item.detalle ? `<div style="font-size:11px;color:var(--rojo);margin-top:8px"><i class="fas fa-chevron-down"></i> Haz clic para más detalles</div>` : ''}
        </div>
        <div class="timeline-dot" style="background:linear-gradient(135deg, ${item.color || 'var(--rojo)'}, ${item.color || 'var(--rojo-oscuro)'}85)">
          ${item.icono || '📌'}
        </div>
        <div style="flex:1"></div>
      </div>`).join('');

    contenedor.innerHTML = `
      <div class="fade-in">
        <div class="text-center mb-4">
          <h3 style="font-family:var(--fuente-titulo);font-size:22px;color:var(--negro)">${titulo}</h3>
          <p style="font-size:13px;color:var(--gris-claro);margin-top:4px">
            <i class="fas fa-hand-point-up"></i> Haz clic en cada elemento para expandir los detalles
          </p>
        </div>
        <div class="timeline-container" style="max-width:800px;margin:0 auto">
          <div class="timeline-line"></div>
          ${itemsHTML}
        </div>
        <div class="text-center mt-4">
          <button class="btn btn-secondary" onclick="window.volverModulos && window.volverModulos()">
            <i class="fas fa-arrow-left"></i> Volver a formatos
          </button>
        </div>
      </div>`;
  },

  /* ------------------------------------------------- */
  /* FORMATO 4: EVALUACIÓN CON RETROALIMENTACIÓN        */
  /* ------------------------------------------------- */
  renderEvaluacion(contenedor, preguntas, titulo) {
    const letras = ['A', 'B', 'C', 'D'];
    let respuestas = new Array(preguntas.length).fill(null);
    let enviada = false;

    function render() {
      const preguntasHTML = preguntas.map((p, pi) => {
        const respondida = respuestas[pi] !== null;
        const opcionesHTML = p.opciones.map((op, oi) => {
          let claseExtra = '';
          if (enviada && respondida) {
            if (oi === p.correcta) claseExtra = 'correcta';
            else if (respuestas[pi] === oi && oi !== p.correcta) claseExtra = 'incorrecta';
          } else if (!enviada && respuestas[pi] === oi) {
            claseExtra = 'selected';
          }
          return `
            <div class="opcion-item ${claseExtra}" onclick="Formatos._evalSeleccionar(${pi}, ${oi})"
                 style="${enviada ? 'cursor:default' : ''}${claseExtra==='selected'?';border-color:var(--rojo);background:rgba(204,0,0,0.05)':''}">
              <div class="opcion-letra">${letras[oi]}</div>
              <span>${op}</span>
              ${enviada && oi === p.correcta ? '<i class="fas fa-check-circle" style="color:var(--acento-verde);margin-left:auto"></i>' : ''}
              ${enviada && respuestas[pi] === oi && oi !== p.correcta ? '<i class="fas fa-times-circle" style="color:var(--rojo);margin-left:auto"></i>' : ''}
            </div>`;
        }).join('');

        const feedbackHTML = enviada && respondida ? `
          <div class="feedback-box ${respuestas[pi] === p.correcta ? 'correcta' : 'incorrecta'}">
            <strong>${respuestas[pi] === p.correcta ? '✅ ¡Correcto!' : '❌ Incorrecto'}</strong><br>
            ${p.explicacion}
          </div>` : '';

        return `
          <div class="pregunta-card fade-in-up delay-${Math.min(pi+1,5)}">
            <div class="pregunta-num">Pregunta ${pi + 1} de ${preguntas.length}</div>
            <div class="pregunta-texto">${p.pregunta}</div>
            <div class="opciones-list">${opcionesHTML}</div>
            ${feedbackHTML}
          </div>`;
      }).join('');

      const todasRespondidas = respuestas.every(r => r !== null);
      const correctas = enviada ? respuestas.filter((r, i) => r === preguntas[i].correcta).length : 0;
      const pct = enviada ? Math.round((correctas / preguntas.length) * 100) : 0;

      contenedor.innerHTML = `
        <div class="evaluacion-container">
          ${enviada ? `
            <div class="card mb-3 fade-in" style="border-left:4px solid ${pct>=70?'var(--acento-verde)':'var(--acento-amarillo)'}">
              <div class="card-body text-center">
                <div class="resultado-score">${pct}%</div>
                <p style="font-size:16px;font-weight:600;margin:8px 0">
                  ${pct>=80?'🎉 ¡Excelente!':pct>=60?'👍 Bien hecho':'📚 Sigue practicando'}
                </p>
                <p style="font-size:13px;color:var(--gris-claro)">
                  ${correctas} de ${preguntas.length} respuestas correctas
                </p>
              </div>
            </div>` : ''}
          ${preguntasHTML}
          <div class="text-center mt-3">
            ${!enviada ? `
              <button class="btn btn-primary btn-lg" onclick="Formatos._evalEnviar()" ${!todasRespondidas?'disabled':''}>
                <i class="fas fa-paper-plane"></i> Enviar respuestas
                ${!todasRespondidas?`<span style="font-size:11px;opacity:.7;display:block">Responde todas las preguntas</span>`:''}
              </button>` : `
              <div class="d-flex gap-2 justify-center flex-wrap">
                <button class="btn btn-outline" onclick="Formatos.renderEvaluacion(document.getElementById('formato-contenido'), ${JSON.stringify(preguntas).replace(/"/g,'&quot;')}, '')">
                  <i class="fas fa-redo"></i> Reintentar
                </button>
                <button class="btn btn-secondary" onclick="window.volverModulos && window.volverModulos()">
                  <i class="fas fa-arrow-left"></i> Volver
                </button>
              </div>`}
          </div>
        </div>`;
    }

    Formatos._evalSeleccionar = (pi, oi) => {
      if (enviada) return;
      respuestas[pi] = oi;
      render();
    };
    Formatos._evalEnviar = () => {
      enviada = true;
      render();
      // Registrar intento
      registrarProgreso(window._actividadActual, 'evaluacion', respuestas.filter((r,i)=>r===preguntas[i].correcta).length / preguntas.length * 100);
    };

    render();
  },

  /* ------------------------------------------------- */
  /* FORMATO 5: PODCAST / NARRACIÓN DE AUDIO            */
  /* ------------------------------------------------- */
  renderPodcast(contenedor, podcastData, titulo) {
    if (podcastData.modalidad === 'link' && podcastData.url) {
      // Renderizar reproductor embebido
      const embedHTML = generarEmbedMedia(podcastData.url);
      contenedor.innerHTML = `
        <div class="fade-in-up" style="max-width:640px;margin:0 auto">
          <div class="podcast-player mb-3">
            <div class="podcast-cover"><i class="fas fa-headphones"></i></div>
            <div class="podcast-title">${titulo}</div>
            <div class="podcast-sub">Audio externo — NEXCAP Capacitaciones</div>
          </div>
          <div style="border-radius:12px;overflow:hidden;box-shadow:var(--sombra)">
            ${embedHTML}
          </div>
          <div class="text-center mt-3">
            <button class="btn btn-secondary" onclick="window.volverModulos && window.volverModulos()">
              <i class="fas fa-arrow-left"></i> Volver
            </button>
          </div>
        </div>`;
      return;
    }

    // Modo simulado
    const guion = podcastData.guion || [];
    const transcripcion = podcastData.transcripcion || guion.map(g => g.texto);
    let reproduciendo = false;
    let progreso = 0;
    let lineaActiva = 0;
    let intervalo = null;

    function togglePlay() {
      reproduciendo = !reproduciendo;
      if (reproduciendo) {
        intervalo = setInterval(() => {
          progreso += 100 / (podcastData.duracionEstimada * 60 * 10);
          if (progreso >= 100) { progreso = 100; reproduciendo = false; clearInterval(intervalo); }
          lineaActiva = Math.floor((progreso / 100) * transcripcion.length);
          actualizarUI();
        }, 100);
      } else {
        clearInterval(intervalo);
      }
      actualizarUI();
    }

    function actualizarUI() {
      const playBtn = document.getElementById('podcast-play-btn');
      const fill = document.getElementById('podcast-fill');
      const tiempoActual = document.getElementById('podcast-tiempo-actual');
      const lineas = document.querySelectorAll('.transcripcion-linea');
      if (playBtn) playBtn.innerHTML = `<i class="fas fa-${reproduciendo ? 'pause' : 'play'}"></i>`;
      if (fill) fill.style.width = `${progreso}%`;
      const totalSeg = (podcastData.duracionEstimada || 3) * 60;
      const actualSeg = Math.floor(progreso / 100 * totalSeg);
      if (tiempoActual) tiempoActual.textContent = `${Math.floor(actualSeg/60)}:${String(actualSeg%60).padStart(2,'0')}`;
      lineas.forEach((l, i) => l.classList.toggle('activa', i === lineaActiva));
      // Scroll a línea activa
      if (lineas[lineaActiva]) lineas[lineaActiva].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    const transcripcionHTML = transcripcion.map((linea, i) =>
      `<div class="transcripcion-linea ${i===0?'activa':''}">${linea}</div>`
    ).join('');

    const durMin = podcastData.duracionEstimada || 3;
    const totalStr = `${durMin}:00`;

    contenedor.innerHTML = `
      <div class="fade-in-up" style="max-width:600px;margin:0 auto">
        <div class="podcast-player mb-3">
          <div class="podcast-cover"><i class="fas fa-headphones"></i></div>
          <div class="podcast-title">${titulo}</div>
          <div class="podcast-sub">Narración simulada · ${durMin} min aprox.</div>
          <div class="podcast-controls">
            <button class="podcast-btn" onclick="Formatos._podcastReiniciar()"><i class="fas fa-step-backward"></i></button>
            <button class="podcast-btn main" id="podcast-play-btn" onclick="Formatos._podcastPlay()">
              <i class="fas fa-play"></i>
            </button>
            <button class="podcast-btn" onclick="Formatos._podcastAdelantar()"><i class="fas fa-step-forward"></i></button>
          </div>
          <div class="podcast-progress">
            <span id="podcast-tiempo-actual">0:00</span>
            <div class="podcast-timeline" onclick="Formatos._podcastSaltar(event, this)">
              <div class="podcast-timeline-fill" id="podcast-fill" style="width:0%"></div>
            </div>
            <span>${totalStr}</span>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fas fa-align-left" style="color:var(--rojo);margin-right:8px"></i>Transcripción</div>
          </div>
          <div class="transcripcion">${transcripcionHTML}</div>
        </div>
        <div class="text-center mt-3">
          <button class="btn btn-secondary" onclick="window.volverModulos && window.volverModulos()">
            <i class="fas fa-arrow-left"></i> Volver
          </button>
        </div>
      </div>`;

    Formatos._podcastPlay = togglePlay;
    Formatos._podcastReiniciar = () => { progreso = 0; lineaActiva = 0; reproduciendo = false; clearInterval(intervalo); actualizarUI(); };
    Formatos._podcastAdelantar = () => { progreso = Math.min(100, progreso + 10); actualizarUI(); };
    Formatos._podcastSaltar = (e, el) => {
      const rect = el.getBoundingClientRect();
      progreso = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      actualizarUI();
    };
  }
};

/* ------------------------------------------------- */
/* GENERADOR DE REPRODUCTORES DE MEDIA               */
/* ------------------------------------------------- */
function generarEmbedMedia(url) {
  if (!url) return '<p>URL no disponible</p>';

  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) {
    return `<iframe width="100%" height="315" src="https://www.youtube.com/embed/${ytMatch[1]}"
      frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen style="display:block"></iframe>`;
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return `<iframe src="https://player.vimeo.com/video/${vimeoMatch[1]}" width="100%" height="315"
      frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  }

  // Spotify (episodio)
  const spotifyEpMatch = url.match(/spotify\.com\/episode\/([a-zA-Z0-9]+)/);
  if (spotifyEpMatch) {
    return `<iframe style="border-radius:12px" src="https://open.spotify.com/embed/episode/${spotifyEpMatch[1]}"
      width="100%" height="152" frameborder="0" allowfullscreen
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
  }

  // SoundCloud
  if (url.includes('soundcloud.com')) {
    return `<iframe width="100%" height="166" scrolling="no" frameborder="no" allow="autoplay"
      src="https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23CC0000&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true"></iframe>`;
  }

  // MP3/Audio directo
  if (url.match(/\.(mp3|wav|ogg|m4a)(\?|$)/i)) {
    return `<audio controls style="width:100%;border-radius:8px;background:var(--gris-muy-claro)">
      <source src="${url}" type="audio/mpeg">
      Tu navegador no soporta el elemento de audio.
    </audio>`;
  }

  // MP4/Video directo
  if (url.match(/\.(mp4|webm|ogg)(\?|$)/i)) {
    return `<video controls style="width:100%;border-radius:8px;max-height:400px">
      <source src="${url}" type="video/mp4">
      Tu navegador no soporta el elemento de video.
    </video>`;
  }

  // URL genérica — intentar iframe
  return `<iframe src="${url}" width="100%" height="315" frameborder="0" allowfullscreen
    style="border-radius:8px"></iframe>`;
}

/**
 * Detecta tipo de contenido de un URL
 */
function detectarTipoMedia(url) {
  if (!url) return 'desconocido';
  if (url.match(/youtube\.com|youtu\.be/)) return 'video';
  if (url.match(/vimeo\.com/)) return 'video';
  if (url.match(/spotify\.com/)) return 'audio';
  if (url.match(/soundcloud\.com/)) return 'audio';
  if (url.match(/\.(mp4|webm|avi|mov)/i)) return 'video';
  if (url.match(/\.(mp3|wav|ogg|m4a|flac)/i)) return 'audio';
  return 'video'; // default
}

/**
 * Detecta plataforma del URL
 */
function detectarPlataforma(url) {
  if (!url) return 'otro';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('vimeo.com')) return 'vimeo';
  if (url.includes('spotify.com')) return 'spotify';
  if (url.includes('soundcloud.com')) return 'soundcloud';
  if (url.match(/\.(mp3|wav|ogg|m4a)/i)) return 'audio_directo';
  if (url.match(/\.(mp4|webm)/i)) return 'video_directo';
  return 'otro';
}

/**
 * Registra progreso del usuario en una actividad
 */
function registrarProgreso(actividadId, formato, score) {
  if (!actividadId) return;
  const sesion = obtenerSesion();
  if (!sesion || !sesion.id) return;
  const key = `nexcap_progreso_${sesion.id}`;
  const progreso = JSON.parse(localStorage.getItem(key) || '{}');
  if (!progreso[actividadId]) progreso[actividadId] = {};
  progreso[actividadId][formato] = { completado: true, score, fecha: new Date().toISOString() };
  localStorage.setItem(key, JSON.stringify(progreso));

  // Actualizar stats de la actividad
  const actividades = JSON.parse(localStorage.getItem('nexcap_actividades') || '[]');
  const idx = actividades.findIndex(a => a.id === actividadId);
  if (idx !== -1) {
    if (!actividades[idx].stats) actividades[idx].stats = { accesos: 0, completados: 0, scorePromedio: 0 };
    actividades[idx].stats.completados++;
    if (score) {
      const prev = actividades[idx].stats.scorePromedio || 0;
      const count = actividades[idx].stats.completados;
      actividades[idx].stats.scorePromedio = Math.round((prev * (count - 1) + score) / count);
    }
    localStorage.setItem('nexcap_actividades', JSON.stringify(actividades));
  }
}

// Exportar al scope global
window.Formatos = Formatos;
window.generarEmbedMedia = generarEmbedMedia;
window.detectarTipoMedia = detectarTipoMedia;
window.detectarPlataforma = detectarPlataforma;
window.registrarProgreso = registrarProgreso;
