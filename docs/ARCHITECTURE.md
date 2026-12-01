# ARCHITECTURE

## 1. Separación estricta

| Capa | Carpeta | Se edita a mano | Contenido |
|---|---|---|---|
| Motor + UI | `src/` | Sí | Reproductor de nodos, apps del teléfono, puzles, audio, guardado |
| Fuente narrativa | `story-src/` | Sí | DSL (`lib.mjs`), `meta.mjs`, `cap1..3.mjs`, `index.mjs`, `build.mjs` |
| Salida estática | `public/stories/` | **No** (generada) | `index.json`, `<caso>/meta.json`, `<caso>/capN.json` |
| Validación | `scripts/validate.mjs` | Sí | Integridad del grafo y de los puzles |
| CI/CD | `.github/workflows/deploy.yml` | Sí | Build + Pages |

El motor carga el contenido por `fetch` en runtime desde `${import.meta.env.BASE_URL}stories/...`. No hay backend.

## 2. Mapa de módulos

| Archivo | Responsabilidad |
|---|---|
| `src/main.tsx`, `src/App.tsx` | Entrada. `App` alterna Hub ↔ `Player` (carga `meta.json`, crea `Engine`, arranca según `Launch`: `resume` / `new` / `restart{chapter,route}`) |
| `src/components/Hub.tsx` | Catálogo (`index.json`), Mapa de Rutas (SVG), ajustes (Modo Dev). Constante `CODES` = los 8 finales |
| `src/components/Phone.tsx` | «Sistema operativo» del móvil: bloqueo, inicio, apps (Mensajes, Fotos, Notas, Teléfono, Herramientas, Ajustes), banners, llamadas, resumen de capítulo/final, inspector dev |
| `src/components/Svgs.tsx` | **Registro de imágenes** `IMAGE_COMPONENTS` (imageId → componente SVG), `ImageView`, `Avatar`, `Wallpaper` |
| `src/components/ZoomViewer.tsx` | Visor con zoom/lupa/arrastre y barra de metadatos |
| `src/puzzles/Puzzles.tsx` | Los 5 componentes de puzle + `PuzzleById` (switch por `type`) |
| `src/engine/engine.ts` | Clase `Engine`: bucle de nodos, ritmo, banners, presencia, guardado, instantáneas, dev |
| `src/engine/types.ts` | **Contrato de tipos** (fuente de verdad del esquema) |
| `src/engine/conditions.ts` | Evaluador seguro de expresiones (sin `eval`) |
| `src/engine/storage.ts` | `localStorage`: guardado por historia y ajustes |
| `src/engine/audio.ts` | Web Audio: `sfx.*`, `StaticVoice` (voz+estática), `Pulser`, `playVoiceNote` |
| `story-src/lib.mjs` | Clase `Ch`: DSL de autoría que emite nodos |
| `scripts/validate.mjs` | Validador (ver §6) |

## 3. Contrato de datos

### 3.1 `public/stories/index.json` → `StoryIndexEntry[]`
`{ id, title, subtitle?, genre?, synopsis?, duration?, status: 'playable'|'soon', path? }`. `path` = carpeta bajo `stories/` (por defecto `id`). Las `soon` solo muestran tarjeta. (`accent` existe en el tipo pero la UI no lo usa.)

### 3.2 `<caso>/meta.json` → `StoryMeta`
| Campo | Notas |
|---|---|
| `id,title,synopsis,genre,duration` | Textos del Hub |
| `characters[]` | `{id,name,role,color,contact?,bio?,status,statuses?[{when,text}]}`. `statuses` = estado dinámico (primera `when` verdadera). `contact:true` → aparece en la pestaña Contactos |
| `chats[]` | `{id,title,subtitle?,kind:'active'|'readonly'|'intercepted',contactId?,unlocked?,unread?,history?[{from,text,t?,imageId?,audioId?}]}`. `history` se precarga; `unread` = badge inicial; sin `unlocked` el chat se revela con `unlockChat` o al llegar un mensaje |
| `notes[]` | `{id,title,body,pin?,puzzleId?,preview?,edited?,checklist?}`. Con `pin`+`puzzleId` la nota está bloqueada hasta resolver ese puzle. `checklist`: las líneas que empiezan por `— `, `• ` o `- ` son casillas marcables |
| `images[]` | `{id,title,caption,file?,when?,where?}` (metadatos del visor). **El SVG vive en `Svgs.tsx`**, no aquí |
| `audios[]` | `{id,title,seconds,words[],corruptFrom,flag}`: transcripción por palabras; las posteriores a `corruptFrom` salen ilegibles hasta que `flag` sea verdadera |
| `puzzles[]` | Ver §3.6 |
| `chapters[]` | `{id,file,title,subtitle?}` en orden (índice = nº de capítulo − 1) |
| `endings[]` | `{code,title,tone,summary}` para cada final |
| `calls[]` | Recientes: `{who,dir:'in'|'out'|'missed',when,t,dur?}` (`who` = id de personaje) |
| `branchLabels` | `{"1":{A,B},"2":{A,B},"3":{A,B}}` para el Mapa de Rutas |
| `initial` | `{time,battery,gallery[],notes[]}` estado inicial del teléfono |

### 3.3 `<caso>/capN.json` → `Chapter`
`{ id, title, start, nodes: Record<nodeId, Node> }`. Todo nodo no terminal lleva `next` (o `then/else`, o `options[].next`).

### 3.4 Nodos (`Node`)
| `type` | Campos | Comportamiento |
|---|---|---|
| `message` | `chatId,senderId,text,imageId?,audioId?,typingMs?,delayMs?` | `senderId:'me'` = mensaje del jugador. Entrante: pausa → «escribiendo…» → burbuja (+ badge/banner si el chat no está abierto). Auto-desbloquea el chat |
| `choice` | `chatId,options[{text,setFlags?,next,when?}]` | Muestra 2-3 opciones **visibles** (`when` filtra). Al elegir: mensaje ✓ → ✓✓ (500 ms) → continúa en `next` |
| `condition` | `expr,then,else` | Ramifica por flags |
| `waitFor` | `expr,chatId,hint?,next` | Pausa activa hasta que `expr` sea verdadera (p. ej. un puzle resuelto); muestra `hint` en el chat |
| `triggerPuzzle` | `puzzleId,next` | **No bloquea**: habilita la herramienta en la app Herramientas (+ banner) |
| `ambient` | `chatId,senderId,text,afterMs,next` | Programa un mensaje tardío **no bloqueante**; espera si hay una elección pendiente o alguien escribiendo |
| `unlockChat` / `unlockGallery` / `unlockNote` | `chatId`/`imageId`/`noteId` | Desbloquea + banner + badge de la app |
| `systemEvent` | `time?,battery?,alert?,chatId?,text?,setFlags?,signal?,glitch?,shake?,delayMs?` | Cambia hora/batería; `text` = línea de sistema en `chatId` (por defecto `'mateo'`, ver §8); `alert` = banner + vibración; `glitch` = parpadeo 5G→3G→Sin servicio→5G; avisos automáticos al cruzar 20/10/5 % de batería |
| `chapterEnd` | `chapter,summary[],ending?` | Cierra capítulo. `ending:true` registra final. Ruta = `cap1..capN` (ver §4) |

### 3.5 Flags y condiciones
Flags = `Record<string,string|boolean|number>` en `run.flags`. Sintaxis de `expr`: identificadores, `'str'`, números, `true/false`, `== != && || ! ( )`. Flag inexistente = falsy. Las opciones fijan flags vía `setFlags`; resolver un puzle fija `puzzle.flag = true`.
**Convención del motor:** las flags `cap1`, `cap2`, `cap3` (`'A'|'B'`) definen la ruta y el final (`cap1+cap2+cap3`). Cualquier otra flag es libre.

### 3.6 Puzles (`PuzzleDef = {id,title,flag,rewardNote?,found?} & spec`)
| `type` | Parámetros | Lógica |
|---|---|---|
| `pin` | `pin,hint?` | Teclado de 4 dígitos. Abre las notas cuyo `puzzleId` coincide |
| `audio` | `audioId,freq,gain,tol` | Dos deslizadores 0-100; resuelto al mantener dentro de `tol` ≈1,2 s |
| `triangulate` | `answer,images[]` | Texto; compara normalizado (mayúsculas, sin `S` inicial) |
| `decode` | `keyword,order[],blocks[{id,title,prev,hash,body}]` | Clave (sin tildes) + ordenar bloques: cada `prev` = `hash` anterior; el primero `prev:'0000'` |
| `extract` | `code,freq,exit,images[]` | 3 capas: código numérico, sintonía (±3 mantenida ≈0,9 s) y salida `S1..S4` |

`rewardNote` = nota que se añade al resolver. `found` = texto del aviso «Pista descubierta».

## 4. Estado, guardado y rutas

- `RunState` (ver `types.ts`): capítulo, `nodeId` actual, flags, hora, batería, `signal`, mensajes por chat, chats/galería/notas desbloqueados, `unread`, `badge`, `solved`, `availablePuzzles`, `summary`.
- `SaveFile`: `{run, snapshots, endings[], branches[]}` en `localStorage`.

| Clave | Contenido |
|---|---|
| `foundphone.save.<storyId>.v2` | `SaveFile` |
| `foundphone.settings.v1` | `{dev,fast,inspector,sound}` |
| `foundphone.pnotes.<storyId>` | Notas del jugador por personaje |
| `foundphone.checks.<storyId>.<noteId>` | Casillas marcadas |

**Política de versionado:** si cambias `RunState`/`SaveFile` de forma incompatible (renombrar nodos, quitar campos), sube el sufijo `.vN` en `src/engine/storage.ts`. Los campos nuevos y opcionales se rellenan al cargar (`Engine.fix`), y los chats nuevos de `meta` se añaden a partidas antiguas; **los `nodeId` renombrados sí exigen subir versión** (un `nodeId` guardado que ya no exista rompe la reanudación).

**Instantáneas / rejugabilidad:** al llegar a un `chapterEnd` sin `ending`, el motor guarda `snapshots["<n+1>:<ruta>"]` (estado completo al inicio del capítulo siguiente). El Mapa de Rutas rejuega desde ahí (`restartAt`). `branches` = rutas descubiertas (`"1:A"`, `"2:AB"`), `endings` = finales.

## 5. Pipeline de contenido

```
story-src/*.mjs --(node story-src/build.mjs)--> public/stories/index.json
                                               public/stories/<caso>/{meta,cap1..N}.json
```
`lib.mjs` (`Ch`): `msg, say, ask, choice, cond, route4, wait, later, sys, chat, gallery, note, puzzle, end, json`. `json()` lanza error si quedan ramas sin cerrar. `ask` lanza si una opción no trae líneas de reacción.

## 6. Qué garantiza `npm run validate`
1. Todo `next/then/else/options[].next` existe y no hay nodos terminales salvo `chapterEnd`.
2. Existen todos los `imageId, audioId, chatId, noteId, puzzleId, senderId` (y los de `history`, `initial`, `puzzles.images`).
3. Cada `imageId` tiene componente SVG en `Svgs.tsx`.
4. Cada opción de `choice` apunta a un mensaje entrante (reacción); 2-4 opciones definidas y 2-3 visibles tras `when`.
5. No más de **4 mensajes entrantes seguidos** sin turno del jugador (un `choice`/`waitFor` reinicia la cuenta).
6. Exploración de todas las ramas: cap1 alcanza A/B; cap2 las 4 rutas; cap3 los **8 finales**, cada uno terminando en el nodo `end_<código>`; sin nodos huérfanos.
7. `waitFor` solo espera flags de puzles ya habilitados con `triggerPuzzle` en ese camino.
8. Coherencia de puzles de `caso-01` (ticket↔PIN, círculos de antenas↔sector, cadena de hashes, palabra clave en el audio, consigna en el chat, etc.).

**Extender:** añade comprobaciones en la sección «Coherencia de puzles» y, para un caso nuevo, parametriza `root` (hoy fijo a `caso-01`; ver §8).

## 7. Assets 100 % offline
- **Imágenes:** componentes React SVG registrados en `IMAGE_COMPONENTS` (clave = `imageId`). Pistas legibles con zoom (visor con lupa). Los metadatos (`file/when/where`) vienen de `meta.images`.
- **Avatares/fondo:** `Avatar` (color+iniciales) y `Wallpaper` (SVG).
- **Audio:** solo Web Audio (`audio.ts`): `sfx` (mensaje, enviar, alerta, llamada, ok/fail, tecla), voz sintetizada con estática (`StaticVoice`), pulso de sintonía (`Pulser`). El audio no arranca hasta un gesto del usuario (política del navegador).

## 8. GitHub Pages (subruta)
- `vite.config.ts`: `base: process.env.GITHUB_ACTIONS ? '/StoriesHub/' : './'`. Si cambias el nombre del repo, cambia esa subruta.
- Todos los `fetch` usan `${import.meta.env.BASE_URL}stories/...` (`App.tsx`, `Hub.tsx`); el motor recibe `base` ya resuelto.
- Workflow: `checkout → setup-node 20 → npm ci → story:build → validate → build → configure-pages → upload-pages-artifact(dist) → deploy-pages`. Requiere *Pages → Source: GitHub Actions*.

## 9. Puntos de extensión al añadir un caso nuevo (y acoplamientos actuales)

Dónde registrar cada cosa y qué sigue siendo específico de `caso-01`. **No se ha desacoplado todavía**; hazlo o respétalo conscientemente.

| Necesidad | Dónde | Acoplamiento actual |
|---|---|---|
| Alta del caso en el Hub | `story-src/index.mjs` (entrada `status:'playable'`) | `build.mjs` importa y escribe **solo** `caso-01` (rutas y `cap1..3` fijas) → generalizar a un bucle por caso |
| Contenido del caso | `story-src/meta.mjs`, `cap1..3.mjs` | El nº de capítulos y el árbol de 8 finales están asumidos (`Hub.tsx` `CODES`, `endings`, `route4`, flags `cap1..3`, nodos `end_<código>` que usa `devSkipChapter`) |
| SVGs nuevos | `IMAGE_COMPONENTS` en `src/components/Svgs.tsx` | **Registro global y plano**: los `imageId` no llevan prefijo de caso → usa prefijo (`caso02_ticket`) o crea registro por caso |
| Fondo/«ficha del dueño» del móvil | `Wallpaper` y la tarjeta de inicio en `Phone.tsx` | Textos fijos: «Clara Vega», «Último acceso 03:14», fecha «Sábado, 13 de noviembre» (inicio y bloqueo) → mover a `meta` |
| Notificación inicial de bloqueo | `LockScreen` en `Phone.tsx` | Fila fija «Llamada perdida · Mamá» en el capítulo 1 |
| Resultado de llamadas | `callOutcome` en `Phone.tsx` | `switch` por ids de personaje de `caso-01` (`mateo, elena, mama, lucia, sombra, clara`); el resto cae en «No contesta» |
| Presencia («en línea», «últ. vez…») | `Engine.presenceOf` en `engine.ts` | `switch` por ids y horas de `caso-01`; lógica dependiente de `cap1` |
| Chat por defecto de líneas de sistema | `systemEvent` en `engine.ts` | `node.chatId ?? 'mateo'` → **siempre pon `chatId`** en `systemEvent` con `text` |
| Contacto oculto hasta desbloqueo | `Contacts` en `Phone.tsx` | Filtro explícito `c.id !== 'clara'` |
| Tipos de puzle nuevos | `PuzzleSpec` en `types.ts` + componente en `Puzzles.tsx` + `case` en `PuzzleById` + icono en `Tools` (`Phone.tsx`) | Los 5 tipos tienen **textos de interfaz de `caso-01`** incrustados (p. ej. citas de Clara en `extract`, «Archivo Cero» en `decode`, nombres «Mateo» en `audio`) |
| Validación del caso | `scripts/validate.mjs` | `root` fijo a `caso-01`; sección de coherencia de puzles específica (grep sobre `Svgs.tsx`, cifras concretas) |
| Audios | `meta.audios` | `VoiceBubble` solo usa `words/corruptFrom/flag`; la voz es genérica (no hay audio por personaje) |

Reglas para no romper casos anteriores: prefijar ids globales (imágenes), no reutilizar claves de `localStorage` (usa `id` único de caso), no modificar la semántica de nodos existentes (añade tipos nuevos en lugar de reinterpretar), y subir la versión de guardado si cambias el esquema.
