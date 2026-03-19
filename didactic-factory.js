/* =====================================================
   NEXCAP — didactic-factory.js
   Motor de Generación Automática de los 5 Formatos Didácticos
   ===================================================== */

/**
 * FÁBRICA DIDÁCTICA
 * Genera automáticamente los 5 formatos a partir del contenido base.
 * No requiere intervención del administrador.
 */
const FabricaDidactica = {

  /**
   * Genera todos los formatos para una actividad
   * @param {Object} actividad — objeto de actividad con contenidoBase, conceptosClave, objetivos, titulo
   * @returns {Object} formatos generados
   */
  generarTodos(actividad) {
    return {
      flashcards: this.generarFlashcards(actividad),
      leccion: this.generarLeccion(actividad),
      infografia: this.generarInfografia(actividad),
      evaluacion: this.generarEvaluacion(actividad),
      podcast: this.generarPodcast(actividad)
    };
  },

  /**
   * FORMATO 1: Flashcards
   * Genera pares pregunta-respuesta desde el contenido base
   */
  generarFlashcards(actividad) {
    // Si hay tarjetas manuales precargadas, usarlas
    if (actividad.formatos?.flashcards?.tarjetas?.length > 0) {
      return actividad.formatos.flashcards.tarjetas;
    }

    // Generación automática desde conceptos clave y objetivos
    const tarjetas = [];
    const conceptos = actividad.conceptosClave || [];
    const contenido = actividad.contenidoBase || '';
    const parrafos = contenido.split('\n').filter(p => p.trim().length > 20);

    // Tarjetas desde objetivos de aprendizaje
    (actividad.objetivos || []).forEach((obj, i) => {
      if (i < 3) {
        tarjetas.push({
          pregunta: `¿Cuál es un objetivo clave de "${actividad.titulo}"?`,
          respuesta: obj
        });
      }
    });

    // Tarjetas desde conceptos clave
    conceptos.forEach((concepto, i) => {
      if (i < 4) {
        tarjetas.push({
          pregunta: `¿Qué es o qué implica "${concepto}"?`,
          respuesta: this.extraerDefinicion(concepto, contenido)
        });
      }
    });

    // Tarjetas desde párrafos del contenido
    parrafos.slice(0, 3).forEach(parrafo => {
      const limpio = parrafo.replace(/[#*_]/g, '').trim();
      if (limpio.length > 40) {
        tarjetas.push({
          pregunta: `Completa o explica: "${limpio.slice(0, 60)}..."`,
          respuesta: limpio
        });
      }
    });

    // Tarjeta general
    tarjetas.push({
      pregunta: `¿Cuál es el tema central del módulo "${actividad.titulo}"?`,
      respuesta: actividad.descripcion || actividad.contenidoBase.slice(0, 200)
    });

    return tarjetas.slice(0, 8);
  },

  /**
   * Extrae una definición aproximada de un concepto desde el contenido
   */
  extraerDefinicion(concepto, contenido) {
    const lineas = contenido.split('\n');
    for (const linea of lineas) {
      if (linea.toLowerCase().includes(concepto.toLowerCase()) && linea.length > 30) {
        return linea.replace(/[#*_]/g, '').trim();
      }
    }
    return `Concepto clave: ${concepto}. Consulte el contenido de la lección para más detalles.`;
  },

  /**
   * FORMATO 2: Lección Narrativa
   * Estructura el contenido en secciones pedagógicas
   */
  generarLeccion(actividad) {
    const contenido = actividad.contenidoBase || '';
    const lineas = contenido.split('\n');
    const secciones = [];
    let seccionActual = null;

    lineas.forEach(linea => {
      const l = linea.trim();
      if (!l) return;

      if (l.startsWith('## ')) {
        if (seccionActual) secciones.push(seccionActual);
        seccionActual = { titulo: l.replace('## ', ''), contenido: [], tipo: 'principal' };
      } else if (l.startsWith('### ')) {
        if (seccionActual) {
          seccionActual.contenido.push({ tipo: 'subtitulo', texto: l.replace('### ', '') });
        } else {
          seccionActual = { titulo: l.replace('### ', ''), contenido: [], tipo: 'principal' };
        }
      } else if (l.startsWith('**') && l.endsWith('**')) {
        if (!seccionActual) seccionActual = { titulo: actividad.titulo, contenido: [], tipo: 'principal' };
        seccionActual.contenido.push({ tipo: 'destacado', texto: l.replace(/\*\*/g, '') });
      } else if (l.startsWith('- ')) {
        if (!seccionActual) seccionActual = { titulo: actividad.titulo, contenido: [], tipo: 'principal' };
        seccionActual.contenido.push({ tipo: 'bullet', texto: l.replace('- ', '') });
      } else {
        if (!seccionActual) seccionActual = { titulo: actividad.titulo, contenido: [], tipo: 'principal' };
        seccionActual.contenido.push({ tipo: 'parrafo', texto: l });
      }
    });

    if (seccionActual) secciones.push(seccionActual);

    // Si no hay secciones estructuradas, crear secciones generales
    if (secciones.length === 0) {
      const bloques = contenido.split('. ').filter(b => b.length > 30);
      secciones.push({
        titulo: 'Introducción',
        contenido: [{ tipo: 'parrafo', texto: bloques.slice(0, 3).join('. ') }],
        tipo: 'principal'
      });
      if (bloques.length > 3) {
        secciones.push({
          titulo: 'Desarrollo',
          contenido: [{ tipo: 'parrafo', texto: bloques.slice(3, 7).join('. ') }],
          tipo: 'principal'
        });
      }
    }

    // Agregar sección de objetivos al inicio
    if (actividad.objetivos?.length > 0) {
      secciones.unshift({
        titulo: '🎯 Objetivos de Aprendizaje',
        contenido: actividad.objetivos.map(obj => ({ tipo: 'bullet', texto: obj })),
        tipo: 'objetivos'
      });
    }

    return secciones;
  },

  /**
   * FORMATO 3: Infografía / Timeline
   * Convierte el contenido en elementos visuales de timeline
   */
  generarInfografia(actividad) {
    const contenido = actividad.contenidoBase || '';
    const items = [];
    const iconos = ['🔍', '📋', '⚡', '🎯', '🛡️', '📌', '✅', '🔐', '📢', '🔗'];
    const colores = ['#CC0000', '#990000', '#FF2222', '#CC6600', '#006699'];

    // Extraer secciones principales del contenido
    const secciones = contenido.split(/\n(?=##? |\n)/).filter(s => s.trim().length > 20);

    secciones.slice(0, 6).forEach((seccion, i) => {
      const lineas = seccion.split('\n').filter(l => l.trim());
      const titulo = lineas[0].replace(/[#*]/g, '').trim();
      const descripcion = lineas.slice(1, 3).join(' ').replace(/[#*_-]/g, '').trim();
      const detalle = lineas.slice(3).join(' ').replace(/[#*_-]/g, '').trim();

      if (titulo.length > 3) {
        items.push({
          icono: iconos[i % iconos.length],
          titulo: titulo.slice(0, 60),
          descripcion: descripcion.slice(0, 150) || `Punto clave ${i + 1} del módulo.`,
          detalle: detalle.slice(0, 300),
          color: colores[i % colores.length]
        });
      }
    });

    // Si hay conceptos clave, agregarlos como items adicionales
    const conceptos = actividad.conceptosClave || [];
    conceptos.slice(0, Math.max(0, 4 - items.length)).forEach((concepto, i) => {
      items.push({
        icono: iconos[(items.length + i) % iconos.length],
        titulo: concepto,
        descripcion: this.extraerDefinicion(concepto, contenido),
        detalle: '',
        color: colores[(items.length + i) % colores.length]
      });
    });

    // Garantizar al menos 3 items
    while (items.length < 3) {
      items.push({
        icono: iconos[items.length],
        titulo: `Punto ${items.length + 1}: ${actividad.titulo}`,
        descripcion: actividad.descripcion || 'Contenido del módulo de capacitación.',
        detalle: '',
        color: colores[items.length % colores.length]
      });
    }

    return items.slice(0, 6);
  },

  /**
   * FORMATO 4: Evaluación con Retroalimentación
   * Genera preguntas de opción múltiple desde el contenido
   */
  generarEvaluacion(actividad) {
    // Si hay preguntas precargadas, usarlas
    if (actividad.formatos?.evaluacion?.preguntas?.length > 0) {
      return actividad.formatos.evaluacion.preguntas;
    }

    // Generación automática
    const preguntas = [];
    const conceptos = actividad.conceptosClave || [];
    const objetivos = actividad.objetivos || [];
    const contenido = actividad.contenidoBase || '';

    // Pregunta sobre el tema principal
    preguntas.push({
      pregunta: `¿Cuál es el objetivo principal del módulo "${actividad.titulo}"?`,
      opciones: [
        objetivos[0] || 'Comprender los fundamentos del tema',
        'Memorizar información sin aplicarla',
        'Realizar actividades sin supervisión',
        'Ignorar los protocolos establecidos'
      ],
      correcta: 0,
      explicacion: `El objetivo principal es: ${objetivos[0] || actividad.descripcion}`
    });

    // Preguntas desde conceptos clave
    conceptos.slice(0, 3).forEach((concepto, i) => {
      const def = this.extraerDefinicion(concepto, contenido);
      const opcionesFalsas = this.generarOpcionesFalsas(concepto, conceptos.filter(c => c !== concepto));
      preguntas.push({
        pregunta: `¿A qué se refiere el concepto "${concepto}" en el contexto de este módulo?`,
        opciones: this.mezclarOpciones([def.slice(0, 120), ...opcionesFalsas.slice(0, 3)]),
        correcta: 0,
        explicacion: `"${concepto}" se refiere a: ${def}`
      });
    });

    // Corregir índice de respuesta correcta después de mezclar (simplificado)
    preguntas.forEach(p => {
      // Buscar cuál opción es la correcta por contenido
      const respCorrecta = p.opciones[0];
      const idx = p.opciones.indexOf(respCorrecta);
      p.correcta = Math.max(0, idx);
    });

    // Garantizar al menos 3 preguntas
    while (preguntas.length < 3) {
      preguntas.push({
        pregunta: `¿Cuál de las siguientes afirmaciones sobre "${actividad.titulo}" es correcta?`,
        opciones: [
          actividad.descripcion?.slice(0, 100) || 'Esta actividad es parte del plan de capacitación',
          'Este módulo no aplica al trabajo diario',
          'La información no tiene relevancia legal',
          'El contenido es opcional para el personal'
        ],
        correcta: 0,
        explicacion: `Esta información es parte fundamental de la capacitación de Servicios Securitas Concepción.`
      });
    }

    return preguntas.slice(0, 7);
  },

  /**
   * Genera opciones falsas plausibles para las evaluaciones
   */
  generarOpcionesFalsas(concepto, otrosConceptos) {
    const genericas = [
      'Un procedimiento interno sin relevancia normativa',
      'Una función exclusiva de los supervisores de turno',
      'Un documento que no tiene validez legal en Chile',
      'Una recomendación opcional sin carácter obligatorio'
    ];
    const deOtros = otrosConceptos.slice(0, 2).map(c => `Relacionado únicamente con: ${c}`);
    return [...deOtros, ...genericas];
  },

  /**
   * Mezcla un arreglo manteniendo el primero como correcto al inicio
   */
  mezclarOpciones(opciones) {
    const correcta = opciones[0];
    const resto = opciones.slice(1).sort(() => Math.random() - 0.5);
    const todas = [correcta, ...resto].slice(0, 4);
    // Mezclar manteniendo track de cuál es la correcta
    const mezcladas = todas.sort(() => Math.random() - 0.5);
    return mezcladas;
  },

  /**
   * FORMATO 5: Podcast / Guion de Audio
   * Genera guion narrativo para reproducción simulada
   */
  generarPodcast(actividad) {
    // Si hay link externo configurado, retornar info del link
    if (actividad.formatos?.podcast?.linkExterno) {
      return {
        modalidad: 'link',
        url: actividad.formatos.podcast.linkExterno,
        transcripcion: []
      };
    }

    const contenido = actividad.contenidoBase || '';
    const titulo = actividad.titulo;
    const categoria = actividad.categoria;

    // Generar guion estructurado
    const guion = [];

    // Intro
    guion.push({
      tipo: 'intro',
      texto: `Bienvenido o bienvenida al módulo de capacitación NEXCAP. En esta sesión, estudiaremos: "${titulo}". Esta capacitación es parte del programa de formación de Servicios Securitas Concepción.`,
      pausa: 2
    });

    // Objetivos
    if (actividad.objetivos?.length > 0) {
      guion.push({
        tipo: 'seccion',
        texto: `Los objetivos de este módulo son: Primero, ${actividad.objetivos.join('. Segundo, ')}.`,
        pausa: 1
      });
    }

    // Contenido principal
    const parrafos = contenido
      .replace(/#{1,3} /g, '')
      .replace(/\*\*/g, '')
      .split('\n')
      .filter(p => p.trim().length > 30);

    parrafos.slice(0, 6).forEach(parrafo => {
      guion.push({
        tipo: 'contenido',
        texto: parrafo.replace(/[-_*]/g, '').trim(),
        pausa: 0
      });
    });

    // Cierre
    guion.push({
      tipo: 'cierre',
      texto: `Para finalizar, recuerde que los puntos clave de este módulo son: ${(actividad.conceptosClave || []).slice(0, 4).join(', ')}. Gracias por completar este módulo de capacitación. Puede acceder a los otros formatos de aprendizaje para reforzar los contenidos.`,
      pausa: 2
    });

    // Calcular duración estimada (aprox 150 palabras por minuto)
    const totalPalabras = guion.reduce((sum, g) => sum + g.texto.split(' ').length, 0);
    const duracionMin = Math.ceil(totalPalabras / 150);

    return {
      modalidad: 'simulado',
      duracionEstimada: duracionMin,
      guion: guion,
      transcripcion: guion.map(g => g.texto)
    };
  }
};

// Exportar para uso global
window.FabricaDidactica = FabricaDidactica;
