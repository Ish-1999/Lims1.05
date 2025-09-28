
# LIMS Offline (PWA)

Aplicación web tipo Bitácora/LIMS **100% offline**, lista para desplegar en **GitHub Pages** o **Netlify**. SPA con pestañas: **Dashboard / Bitácora / Inventario / Usuarios / Ajustes**.

- Persistencia: **IndexedDB** (stores: `entries`, `inventory`, `images`, `users`, `settings`)
- PWA: `sw.js` + `manifest.json`, cache del shell y módulos on‑demand
- UI utilitaria y responsive (util.css)
- Exportar/Importar JSON, CSV y **XLSX** (carga on‑demand de **SheetJS**)
- Imágenes comprimidas en **Web Worker** y guardadas como **Blob** (no dataURL)
- **Firmas electrónicas** por rol con canvas + PIN (hash **SHA‑256 + salt**)
- Reporte/CoA imprimible (A4) con **QR** (ID de la entrada) usando módulo on‑demand

## Estructura

```
/ (raíz)
├─ index.html
├─ manifest.json
├─ sw.js
├─ css/util.css
├─ js/
│  ├─ app.js           # bootstrap SPA, login, tabs
│  ├─ idb.js           # helper IndexedDB + schema con índices
│  ├─ utils.js         # helpers (debounce, sha256, CSV, ensureXLSX/QR)
│  ├─ entries.js       # CRUD bitácora, firmas, reporte/CoA
│  ├─ inventory.js     # CRUD inventario + etiquetas (OK/Bajo/Por caducar/Caducado)
│  ├─ users.js         # CRUD usuarios + hash de PIN
│  ├─ dashboard.js     # KPIs + buscador/filtrado
│  └─ settings.js      # export/import JSON/CSV/XLSX + seeds + wipe
├─ workers/image-worker.js  # compresión de imágenes (1600px, q≈0.8)
├─ assets/icon-192.png, icon-512.png
└─ data/seeds.json
```

### IndexedDB & Índices

- **entries**: índices `by_mes`, `by_estado`, `by_fecha`, `by_owner`
- **inventory**: índices `by_nombre`, `by_cad`
- **images**: blobs por `id`
- **users**: `id` como keyPath

### Roles y permisos

- **Admin**: todo (CRUD usuarios, borrar, wipe, reasignar propietario *[extensible]*)
- **Analista**: crear/editar sus entradas, firmar **Elaboró**
- **Revisor**: firmar **Revisó** → estado `Firmado`
- **Aprobador**: firmar **Aprobó** → estado `Aprobado`

PIN almacenado con `SHA-256(salt + pin)` (ver `users.js`). En demo: se crean usuarios base con PIN `1234` al primer arranque.

### Exportaciones

- **JSON**: base completa (`entries`, `inventory`, `users`)
- **CSV**: Entradas e Inventario (encabezados establecidos)
- **XLSX**: carga on‑demand de SheetJS:  
  ```js
  async function ensureXLSX(){
    if(!window.XLSX){
      window.XLSX = await import('https://cdn.jsdelivr.net/npm/xlsx@0.20.0/+esm');
    }
  }
  ```
  El `sw.js` cachea estos módulos CDN tras la primera descarga para uso offline.

### QR del Reporte/CoA

Se genera on‑demand con el módulo `qrcode` vía **ESM** desde jsDelivr y queda cacheado por el SW. El QR contiene el **ID de la entrada**. En el reporte se valida opcionalmente un **hash SHA‑256** del contenido firmado para mostrar “válida/alterada”.

### Optimización de listas

- **Debounce** (~200ms) en buscadores
- Render por **lotes** (`DocumentFragment`) para listas grandes

### Accesibilidad básica

- Labels conectados, contraste elevado, navegación con teclado, indicadores visibles.

## Uso local

1. Descarga el ZIP y descomprímelo.
2. Abre `index.html` en tu navegador **(Chrome/Edge/Firefox)**.
3. La primera vez se te pedirá iniciar sesión o continuar como invitado.  
   Usuarios demo se crean automáticamente (PIN `1234`): Admin / Ana / Raúl / Sofía.

> Nota: Para que el modo **offline** funcione, sirve el sitio desde `https:` o `http://localhost` (para registrar el Service Worker). GitHub Pages y Netlify ya lo hacen.

## Despliegue en GitHub Pages

1. Crea un repositorio, sube todos los archivos.
2. En **Settings → Pages**, selecciona la rama `main` y carpeta `/ (root)`
3. Abre la URL de Pages y **refresca una vez** para cachear el shell PWA.

## Datos de ejemplo

En **Ajustes → Cargar datos demo** puedes poblar la base con `data/seeds.json`.

## Roadmap sugerido (extensiones)

- Reasignar `ownerId` (Admin)
- Auditoría detallada por campo
- Validaciones avanzadas de inventario (por `id` en materiales)
- Campos personalizados de resultados (plantillas por método)
- Exportar PDF (client-side via `print()` ya listo)
- Sincronización opcional (cuando se desee un backend)


## Nota v2
- Inicio como Invitado por defecto (botón **Iniciar sesión** en el header).
- Corrección menor en `utils.js` para CSV.
- `sw.js` actualizado (CACHE_NAME v2) para refrescar el caché en GitHub Pages.


## Nota v3 (móvil + reporte)
- Optimización móvil (tabs scroll, tabla con scroll horizontal, targets táctiles más cómodos).
- Observaciones en Bitácora con fuente más pequeña.
- Reporte/CoA ahora incluye **Imágenes adjuntas** (miniaturas) y mantiene Observaciones.
- SW cache actualizado (v3).


## Nota v4 (Observaciones + Login móvil + Perfiles)
- Botón **“Añadir al reporte”** en Observaciones (guarda al instante).
- Botón **“Guardar & Reporte”** que persiste y abre el CoA con lo último.
- Login optimizado en móvil + opción **“Crear perfil”** (Analista/Revisor/Aprobador/Encargado de Lab/Catedrático). Mapeo: *Encargado de Lab → Aprobador*, *Catedrático → Revisor*.
- Cache SW actualizado (v4).


## Nota v5 (Sin inicio de sesión / Perfiles en firmas)
- Eliminado el inicio de sesión. Ya no se requiere PIN.
- Nueva pestaña **Perfiles** (antes Usuarios) accesible a todos.
- Al firmar, se elige un **perfil** desde un selector (o se crea rápido en el momento).
- Perfiles disponibles: Analista, Revisor, Aprobador, Encargado de Lab (→ Aprobador), Catedrático (→ Revisor).
- El reporte muestra el **perfil** junto al nombre en cada firma.
- SW actualizado (v5).
