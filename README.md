# NEXCAP — Plataforma de Capacitaciones Securitas Concepción

> Sistema e-learning corporativo para el personal de seguridad privada. 100% estático, sin servidor, compatible con GitHub Pages.

---

## Estructura del Proyecto

```
NEXCAP/
├── index.html                  # Login principal
├── dashboard-user.html         # Portal del personal (guardias y supervisores)
├── dashboard-admin.html        # Hub del administrador
├── admin-activities.html       # Fábrica Didáctica — gestión de actividades
├── admin-content.html          # Gestión de contenido por sección
├── admin-media.html            # Gestión de videos y podcasts
├── admin-users.html            # Gestión de usuarios
├── admin-stats.html            # Panel de estadísticas
├── css/
│   └── styles.css              # Estilos globales
├── js/
│   ├── auth.js                 # Autenticación y sesión
│   ├── content.js              # Renderizado de contenido del usuario
│   ├── admin.js                # Lógica del panel administrativo
│   ├── didactic-factory.js     # Motor de generación de 5 formatos
│   ├── formats.js              # Renderizado de cada formato didáctico
│   └── stats.js                # Lógica de estadísticas
└── data/
    └── content.json            # Base de datos semilla (cargada en localStorage)
```

---

## Credenciales de Acceso

| Área | Usuario | Contraseña |
|------|---------|-----------|
| Personal (guardia/supervisor) | `12972575-3` (RUT) | `securitas1234` |
| Administrador | `adminsec` | `securitas2026` |

---

## Despliegue en GitHub Pages

### Paso 1 — Crear repositorio
1. Ve a [github.com](https://github.com) e inicia sesión.
2. Haz clic en **New repository**.
3. Nombra el repositorio (ej: `nexcap`).
4. Selecciona **Public** (GitHub Pages requiere repositorio público en plan gratuito).
5. Haz clic en **Create repository**.

### Paso 2 — Subir archivos
**Opción A — Interfaz web:**
1. En la página del repositorio, haz clic en **uploading an existing file**.
2. Arrastra toda la carpeta NEXCAP o sube archivo por archivo.
3. Haz clic en **Commit changes**.

**Opción B — Git (recomendado):**
```bash
git clone https://github.com/TU_USUARIO/nexcap.git
cp -r NEXCAP/* nexcap/
cd nexcap
git add .
git commit -m "Despliegue inicial NEXCAP"
git push origin main
```

### Paso 3 — Activar GitHub Pages
1. Ve a **Settings** del repositorio.
2. En el menú lateral, selecciona **Pages**.
3. En **Source**, elige **Deploy from a branch**.
4. Selecciona la rama **main** y carpeta **/ (root)**.
5. Haz clic en **Save**.

### Paso 4 — Acceder a la plataforma
Después de 1-2 minutos, tu plataforma estará disponible en:
```
https://TU_USUARIO.github.io/nexcap/
```

---

## Guía de Uso — Panel de Administración

### Acceso al Panel
1. Ingresa con usuario `adminsec` / contraseña `securitas2026`.
2. Serás redirigido automáticamente al Panel de Administración.

### Fábrica Didáctica (admin-activities.html)
La función más importante de NEXCAP. Permite crear actividades de capacitación que se convierten automáticamente en 5 formatos de aprendizaje:

1. Haz clic en **Nueva Actividad**.
2. Completa los campos:
   - **Título**: nombre claro de la actividad.
   - **Contenido Principal**: el texto base de la capacitación. Usa `##` para títulos de sección y `-` para listas.
   - **Objetivos**: uno por línea.
3. Haz clic en **Guardar y Generar Formatos**.
4. El sistema genera automáticamente: Flashcards, Lección, Infografía, Evaluación y Podcast.
5. Usa los botones de previsualización para revisar cada formato.

**Formato del contenido:**
```
## Introducción
Texto introductorio del tema...

## Conceptos Clave
- Término 1: Definición clara
- Término 2: Definición clara

## Procedimiento
Descripción del procedimiento paso a paso...

## Conclusión
Resumen y puntos importantes...
```

### Gestión de Contenido (admin-content.html)
Administra el contenido de las 4 secciones del portal de usuario:
- **Material de Apoyo**: procedimientos, manuales, protocolos.
- **Marco Legal**: leyes, reglamentos, artículos.
- **Glosario**: términos y definiciones.
- **Recursos Descargables**: documentos externos por link.

### Videos y Podcasts (admin-media.html)
Agrega contenido multimedia pegando un link. Plataformas soportadas:
- **YouTube**: `https://www.youtube.com/watch?v=...`
- **Vimeo**: `https://vimeo.com/...`
- **Spotify**: `https://open.spotify.com/...`
- **SoundCloud**: `https://soundcloud.com/...`
- **MP3 directo**: `https://ejemplo.com/audio.mp3`
- **MP4 directo**: `https://ejemplo.com/video.mp4`

### Gestión de Usuarios (admin-users.html)
Crea cuentas para el personal con:
- Nombre completo y RUT (formato `12345678-9`).
- Contraseña de acceso.
- Perfil: guardia o supervisor.
- Instalación asignada.

---

## Almacenamiento de Datos

NEXCAP usa `localStorage` del navegador. Los datos persisten mientras no se limpie el almacenamiento del navegador.

| Clave localStorage | Contenido |
|---|---|
| `nexcap_usuarios` | Lista de usuarios |
| `nexcap_actividades` | Actividades con los 5 formatos generados |
| `nexcap_materiales` | Material de apoyo |
| `nexcap_marco_legal` | Marco legal |
| `nexcap_glosario` | Glosario |
| `nexcap_recursos` | Recursos descargables |
| `nexcap_media` | Videos y podcasts |
| `nexcap_instalaciones` | Lista de instalaciones |
| `nexcap_progreso_{id}` | Progreso individual por usuario |

### Resetear datos (volver al estado inicial)
Abre la consola del navegador (F12) y ejecuta:
```javascript
Object.keys(localStorage).filter(k => k.startsWith('nexcap')).forEach(k => localStorage.removeItem(k));
location.reload();
```

---

## Limitaciones del Plan Gratuito (GitHub Pages)

- No hay backend: no se pueden subir archivos directamente. Usar links externos para documentos.
- Los datos se guardan en el navegador del usuario (localStorage), no en la nube.
- Si el usuario limpia su navegador, el progreso se pierde.
- Para producción con persistencia real, considera desplegarlo con un backend simple (Node.js/Firebase).

---

## Soporte Técnico

Plataforma desarrollada para **Servicios Securitas Concepción**.  
Versión: 1.0 — NEXCAP (Plataforma de Capacitaciones)
