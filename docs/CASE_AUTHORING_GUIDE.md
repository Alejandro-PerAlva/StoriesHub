# CASE AUTHORING GUIDE · crear un caso nuevo

Antes de empezar lee `docs/ARCHITECTURE.md` §3 (contratos) y §9 (**puntos de extensión y acoplamientos**). `caso-01` es la referencia de estructura, no una plantilla de contenido.

## 1. Arquitectura narrativa estándar
- **3 capítulos**, cada uno termina con una decisión binaria que fija `cap1`, `cap2`, `cap3` ∈ `{A,B}`.
- Árbol de **8 finales** `AAA … BBB`. El motor, el Mapa de Rutas y el validador asumen este esquema.
- **Eventos canónicos** (ocurren siempre) vs **ramas** (dependen de flags). Las micro-decisiones reconvergen en el tronco; solo las 3 decisiones clímax (+ flags usadas en `condition`/`route4`) bifurcan de verdad.
- **Proximidad/divergencia:** finales que comparten prefijo (`AAA`/`AAB`) comparten preparación pero cierran con desenlaces radicalmente distintos; finales opuestos (`AAA`/`BBB`) deben sentirse mundos distintos (tono, estado de los personajes, último mensaje).
- **Duración objetivo:** ~30 min por capítulo (≈ 60-90 mensajes entrantes + 10-14 decisiones + 1-2 puzles). Cap 3 incluye 8 epílogos de ~8 eventos con ≥ 2 intervenciones del jugador.
- Estructura de capítulo recomendada: apertura (según ruta previa) → pausas/exploración de otros chats → pista cruzada → puzle(s) → decisión clímax → reacciones por ruta (`route4`) → `chapterEnd`.

## 2. Escritura y realismo
- **Español natural de chat móvil** (España): mensajes cortos, sin signos de apertura a menudo, dudas, correcciones, mensajes en dos tiempos. Nada de párrafos expositivos ni «tono IA».
- **Una voz por personaje** (define una tabla antes de escribir): longitud típica, léxico, tics, qué evita decir. Ej.: informante nervioso/técnico y entrecortado; familiar cercano y coloquial; antagonista seco y breve; protagonista ausente ágil y telegráfica.
- **Micro-decisiones:** cada 2-4 mensajes entrantes, un `ask` con 2-3 matices (empático, desconfiado, directo, pregunta concreta). **Cada opción recibe 1-2 reacciones propias** antes de reconverger. Marca con flags solo lo que luego se use.
- **Chats de relleno** (familia, banco/SMS, casero/compañero, trabajo, grupo de amigos): historial «Hace 2 días / Ayer / Hoy», humor y detalles humanos, 1-2 sin leer, y pistas sutiles (cargos con hora, alertas de login). Amplía `history` en `meta`; usa `unread` para el badge inicial.
- **Ambiente:** notas cotidianas (checklists), 2-3 imágenes ambientales (horarios, pizarra, post-it), `calls` coherentes con las horas, `ambient` para mensajes tardíos.
- **Coherencia temporal:** fechas/horas de tickets, SMS, notas, nombres de archivo y `initial.time` deben cuadrar con los puzles.

## 3. Diseño de puzles
1. Define la **solución** primero y luego reparte pistas en **≥ 2 apps distintas** (p. ej. Fotos + Mensajes; Notas + Galería de un chat).
2. Añade **distractores creíbles** (otra hora, otro número) y una regla que los descarte (dicha por un personaje en un chat).
3. Verifica **matemática/lógicamente** en `validate.mjs` (sección «Coherencia de puzles»): p. ej. que el punto de cruce de los círculos cae en la celda esperada, que la cadena `prev→hash` ordena los bloques, que el PIN sale de datos presentes en el SVG y en el chat.
4. Parámetros por tipo: ver `docs/ARCHITECTURE.md` §3.6. Los 5 tipos existentes (`pin, audio, triangulate, decode, extract`) son reutilizables cambiando datos; **sus textos de UI están acoplados a `caso-01`** (ver §9 de ARCHITECTURE: genericiza antes de reutilizar).
5. Integración narrativa: `puzzle()` → `ask` «dame un minuto» → `wait(flag, chat, hint)` → `ask` para compartir. Nunca reacciones automáticas.
6. `rewardNote` para dejar constancia del descubrimiento; `found` = aviso corto.

## 4. Paso a paso técnico (`caso-XX`)
1. **Elige id** único (`caso-02`). Los `imageId` y claves compartidas deben llevar prefijo del caso (el registro de SVGs es global).
2. **Registra en el Hub:** añade la entrada a `story-src/index.mjs` (`status:'playable'`, `path`).
3. **Escribe `story-src/` del caso.** `build.mjs` actual solo genera `caso-01`: antes, generalízalo (p. ej. carpeta `story-src/<caso>/` con `meta.mjs`, `cap1..3.mjs` y un bucle por caso) manteniendo salida `public/stories/<caso>/`.
   Estructura mínima:
   ```
   story-src/<caso>/meta.mjs   export const meta = { id, title, synopsis, genre, duration, characters, chats, notes, images, audios, puzzles, chapters, endings, calls, branchLabels, initial }
   story-src/<caso>/cap1.mjs   export function cap1() { const c = new Ch('cap1','Título','c1_'); ...; return c.json() }
   story-src/<caso>/cap2.mjs, cap3.mjs
   ```
4. **SVGs:** crea los componentes en `src/components/Svgs.tsx` (o un módulo propio) y regístralos en `IMAGE_COMPONENTS`. Deben ser legibles en móvil con zoom. Si necesitas fondo/ficha propios, ver acoplamientos de `Wallpaper` y la tarjeta de inicio.
5. **Personajes:** ids estables; revisa `callOutcome` (Phone.tsx) y `presenceOf` (engine.ts) para dar resultado de llamada/presencia a los nuevos ids.
6. **Puzles:** instancias en `meta.puzzles` (flag única por puzle, p. ej. `pin_ok`); si necesitas un tipo nuevo, añade a `PuzzleSpec`, componente, `case` en `PuzzleById` e icono en `Tools`.
7. **Validador:** parametriza `root` por caso y añade tus comprobaciones de coherencia.
8. **Nombres obligatorios para el motor:** flags `cap1/cap2/cap3`; nodos finales `end_AAA … end_BBB` (el `chapterEnd` con `ending:true` de cada final); inicio de capítulo = `start` devuelto por `c.json()`.
9. Ejecuta `npm run story:build && npm run validate && npm run build`.
10. QA (ver `docs/DESIGN_AND_UX.md` §4) y commit.

### Referencia rápida del DSL (`story-src/lib.mjs`)
```js
const c = new Ch(id, title, prefix)          // prefix de ids de nodo: 'c1_'
c.sys({ time, battery, chatId, text, alert, signal, glitch, shake, setFlags, delayMs })
c.msg(chat, from, text, { d, t, img, aud })  // from:'me' = jugador
c.say(chat, 'línea1', ['otroId','línea2'])   // 1-3 mensajes del contacto del chat
c.ask(chat, [[texto, {flag:'x'}, ['reac1','reac2'], 'whenExpr?'], ...])  // reacción obligatoria
c.choice(chat, [[texto, flags, () => {/*rama libre*/}, when?], ...])
c.cond("cap1=='A'", () => {...}, () => {...})
c.route4({ AA: fn, AB: fn, BA: fn, BB: fn }) // ramifica por cap1+cap2
c.puzzle('id'); c.wait("pin_ok", chat, 'pista'); c.later(chat, from, text, afterMs)
c.chat('id','texto'); c.gallery('imgId'); c.note('noteId')
c.end(chapterN, ['resumen',...], { id:'end_AAA', ending:true })   // sin ending:true = fin de capítulo
return c.json()
```
Ramas: tras `ask/choice/cond` el flujo se une automáticamente; `end` cierra la rama.

## 5. Hacer / No hacer
| Hacer | No hacer |
|---|---|
| Probar `validate` tras cada edición de guion | Superar 4 mensajes entrantes seguidos |
| Dar `chatId` a todo `systemEvent` con `text` | Depender del chat por defecto del motor |
| Reacciones específicas por opción | Opciones que saltan al tronco sin respuesta |
| Pistas en ≥ 2 apps + distractores | Pista única en un chat |
| Prefijar `imageId` del caso | Reutilizar ids de SVG de otro caso |
| Subir la versión del guardado si renombras nodos | Cambiar `nodeId` y mantener `.v2` |

## 6. Definition of Done
- [ ] `story:build`, `validate`, `build` limpios.
- [ ] Las **8 rutas** alcanzables (el validador lo comprueba) y cada final termina en `end_<código>`.
- [ ] Sin nodos huérfanos, ramas abiertas ni referencias rotas; todos los `imageId/audioId/chatId/puzzleId` existen.
- [ ] Puzles resueltos **por la UI real** y coherentes con SVGs/textos; opciones de compartir aparecen tras la flag.
- [ ] Prueba E2E en **móvil 390×844 y escritorio 1280×800**: sin errores de consola, 404 ni desbordes; ritmo a 1× agradable.
- [ ] Mapa de Rutas: rejugar un capítulo con otra rama sin arrastrar flags.
- [ ] Revisión de lenguaje (voces distintas) y de los 8 epílogos.
- [ ] Sin datos privados en el repo; push a `main` y workflow de Pages verde.
