# DESIGN & UX

## 1. Filosofía «Teléfono vivo»
El jugador **no** está en una app de chat: está en el móvil de otra persona. Todo debe parecer usado antes de empezar y seguir vivo mientras se explora, sin estorbar el turno activo.

| Pieza | Comportamiento |
|---|---|
| **Pantalla de bloqueo** | Al iniciar/cambiar de capítulo (`engine.session` cambia): fondo, hora de la escena y hasta 2 notificaciones (mensajes sin leer). Tocar/deslizar desbloquea (animación `slideup`) |
| **Inicio** | Fondo SVG, reloj, tarjeta del dueño, cuadrícula de 6 apps con **badges rojos en tiempo real**: Mensajes (suma `unread`), Fotos/Notas (`badge`, se limpia al abrir), Herramientas (puzles disponibles sin resolver) |
| **Navegación** | Sin pestañas fijas. Barra gesto inferior (`aria-label="Inicio"`) vuelve siempre al inicio. Cada app se abre con transición `appin` y `active:scale-95` en iconos/botones |
| **Barra de estado** | Persistente: hora y batería de la escena, señal (`5G`/`3G`/`Sin servicio` según `run.signal`), botón rápido de sonido |
| **Apps** | **Mensajes** (lista + chats; estados `active`/`readonly`/`intercepted`), **Fotos** (cuadrícula + visor con zoom/lupa y metadatos), **Notas** (bloqueadas por PIN, checklists, fecha de edición), **Teléfono** (Recientes + Contactos con ficha, estado y notas del jugador; pulsar llama), **Herramientas** (puzles habilitados), **Ajustes** (volver al Hub, sonido, Modo Dev) |
| **Presencia** | Cabecera del chat: «escribiendo…», «en línea», «últ. vez hoy a las HH:MM», «sin conexión» (si `signal` = Sin servicio). En la lista, «escribiendo…» en verde |
| **Vida ambiental** | Nodo `ambient` (mensajes tardíos de Mamá/banco/casero), `systemEvent.glitch` (5G→3G→Sin servicio), avisos de batería al cruzar 20/10/5 %, vibración visual en alertas |
| **Llamadas** | Pulsar un reciente/contacto abre pantalla «Llamando…» (tono sintético) y un resultado por personaje (buzón, cuelga, bloqueada…). No hay llamadas con diálogo |
| **Sonido** | Efectos sutiles (seno/triángulo, volúmenes ≤ 0,05). Mute global desde la barra o Ajustes |

## 2. Ritmo e interactividad (valores reales del motor)

| Regla | Valor | Dónde |
|---|---|---|
| «Escribiendo…» | `len × 45 ms`, mín 900, máx 3200 (override `typingMs`) | `engine.ts` (nodo `message`) |
| Pausa previa, mismo emisor y chat | 600-1100 ms | ídem |
| Pausa previa, cambio de chat | 1900-2600 ms | ídem |
| Pausa previa por defecto | 1000-1500 ms (override `delayMs`) | ídem |
| Tras enviar el jugador | ✓ al instante → ✓✓ a 500 ms → +700 ms antes de que el contacto empiece a escribir | `choose()` / nodo `choice` |
| Velocidad Dev ×10 | multiplica todas las esperas por 0,1 | `Engine.ms` |
| Banners | 1 por chat (el nuevo sustituye), máx. 2, caducan a 5,2 s, clicables y descartables | `notify()` |
| `ambient` | Espera (reintento 2,5 s) si hay `choice` pendiente o alguien escribiendo | nodo `ambient` |

**Límites de guion** (los comprueba `validate`): ≤ 4 mensajes entrantes seguidos sin turno del jugador; cada opción con 1-2 reacciones; 2-3 opciones visibles; un solo hilo narrativo (cursor único) → nunca llegan ráfagas simultáneas de varios chats. Los chats secundarios se intercalan como **1 mensaje suelto**, no como bloques.

**Scroll inteligente:** si el jugador se aleja del final (> 70 px) no se fuerza el scroll; aparece el botón «Nuevos mensajes (n)». Al enviar una respuesta se vuelve al final. Cuando aparecen opciones/hint el scroll baja sin animación para que nunca queden tapando el último mensaje.

**Ergonomía móvil:** botones de opción `min-h 44 px`; panel de opciones `max-h 46dvh` con scroll interno; móvil = `100dvh` sin marco; escritorio (`sm:`) = marco 390×820 (máx. 94dvh) con botón «← Hub» fuera; el Hub tiene el mapa con scroll horizontal propio (sin desbordar la página).

## 3. Puzles desacoplados (principio central)
> Resolver un puzle **guarda conocimiento y flags**; **nunca** dispara la reacción de un personaje.

Patrón obligatorio en el guion:
1. `puzzle('id')` (`triggerPuzzle`) → la herramienta aparece en *Herramientas* (no bloquea).
2. El personaje pide algo; el jugador puede responder «dame un minuto» (`ask`) y explorar libremente.
3. `wait('flag', chat, 'pista')` (`waitFor`) → el chat muestra la pista «Investiga el teléfono…».
4. Al cumplirse, `ask(...)` con opciones para **compartir** lo descubierto; solo entonces el personaje responde.

Si el jugador ya había resuelto el puzle antes, `waitFor` pasa al instante. Resolver muestra «🔎 Pista descubierta» y, si hay `rewardNote`, añade una nota. No uses un puzle como puerta de un único diálogo oculto: la información debe poder encontrarse en varias apps.

## 4. Herramientas de QA incluidas
- **Modo Dev** (Hub → engranaje): `dev` activa velocidad ×10 e **inspector flotante** (flags, nodo actual, «Saltar puzle», «Saltar cap.»).
- **Mapa de Rutas**: árbol Cap1 → A/B → Cap2 → AA..BB → 8 finales; nodos descubiertos son clicables para **rejugar desde el inicio de un capítulo** con esa ruta (usa instantáneas). Las flags del capítulo rejugado y posteriores se reinician (las de rutas previas se conservan).
- **E2E recomendado** (Playwright/Chromium headless, fuera del repo o en carpeta temporal ignorada):
  - Móvil 390×844 y escritorio 1280×800; fallar si hay `console.error`, `pageerror`, respuestas ≥ 400 o `scrollWidth > clientWidth`.
  - Activar `foundphone.settings.v1 = {dev:true,fast:true,...}` por `addInitScript` y **borrar** claves `foundphone.save.*` entre pruebas.
  - Recorrer rutas opuestas (`AAA`, `BBB`) resolviendo los 5 puzles por UI; después Mapa de Rutas → rejugar un capítulo con otra rama y comprobar que `flags.capN` no se arrastran.
  - Probar a 1× (sin Dev) el ritmo, el doble check y «Nuevos mensajes ↓» (usa viewport bajo, p. ej. 390×520, para que haya scroll).
- **Trampas de selectores**: los banners repiten texto de apps/puzles (p. ej. «Herramientas», «Triangulación»); selecciona iconos con `.grid-cols-4 button:has-text(...)` y los puzles con `button.rounded-xl`. La pantalla de bloqueo hay que tocarla tras cada cambio de capítulo. El inspector Dev puede tapar la zona inferior derecha.
- `vite preview` con base `/StoriesHub/` puede servir 404 para los JS en algunos entornos; para QA local sirve `dist/` con un servidor estático enlazando la carpeta como `/StoriesHub`.
