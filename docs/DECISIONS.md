# DECISIONS (ADR breve)

| # | Decisión | Por qué | Antipatrón a evitar |
|---|---|---|---|
| 1 | Guion en `story-src/*.mjs` (DSL `Ch`) que genera JSON | Árboles de 200+ nodos con ids encadenados a mano son inmanejables; el DSL enlaza `next`, une ramas y falla si queda una rama abierta | Editar `public/stories/*.json` a mano (se pierde en el siguiente `story:build` y rompe enlaces) |
| 2 | Motor y contenido separados por JSON cargado con `fetch` | Añadir casos sin tocar código; mismo build para dev y Pages | Incrustar texto de historia en componentes React |
| 3 | Sin assets remotos: SVG inline + Web Audio | Cero 404, funciona offline, pistas verificables numéricamente | URLs de imágenes/`.mp3`; capturas rasterizadas no versionables |
| 4 | `BASE_URL` y `base` dependiente de `GITHUB_ACTIONS` | Pages sirve en subruta; en local `./` | Rutas absolutas `/stories/...` (404 en producción) |
| 5 | Teléfono con inicio y apps separadas (no pestañas fijas de una app) | Inmersión: explorar el móvil es la mitad del juego; cada app tiene su badge | Barra de pestañas permanente; una sola «app de chat» |
| 6 | Puzles desacoplados de la narrativa (`triggerPuzzle` no bloquea, `waitFor` + `ask`) | El jugador resuelve a su ritmo y decide qué comparte; evita «magia» automática | Modal obligatorio que bloquea el hilo; reacción automática al resolver |
| 7 | Cursor narrativo único + límites de ráfaga validados | Garantiza que nada compite con el turno del jugador | Eventos paralelos de varios chats a la vez |
| 8 | Cada `choice` obliga a reacción específica y reconverge | Mucha agencia sin explotar el árbol (siguen 8 finales) | Opciones cosméticas que saltan directo al tronco |
| 9 | Scroll no forzado + «Nuevos mensajes ↓» | Releer sin que el chat salte | `scrollIntoView` incondicional |
| 10 | Pacing calculado por el motor (45 ms/car., pausas) y no por mensaje | Coherencia; el guion solo fuerza excepciones (`d`, `t`) | Tiempos escritos a mano en cada nodo |
| 11 | Guardado versionado (`...v2`) + instantáneas por capítulo/ruta | Rejugar capítulos con rutas previas sin corromper flags | Reutilizar clave tras cambiar `nodeId` o esquema |
| 12 | Mute y Modo Dev accesibles; Dev oculto tras ajustes | QA rápido sin ensuciar la experiencia | Botones de debug siempre visibles |
| 13 | Validador de grafo + coherencia de puzles en CI | Evita callejones, finales inalcanzables y pistas incoherentes antes de publicar | Confiar solo en `tsc` |
| 14 | Ambiente con `ambient`, `glitch`, presencia | El móvil «vive» sin romper el turno | Eventos ambientales que abren modales o bloquean |

## Lecciones de QA (no repetir)
- Un chat que espera algo del jugador en **otro** chat/app parece «atascado»: usa `waitFor` con `hint` o un `ask` previo que oriente.
- Revisar que las opciones no tapen el último mensaje en viewports bajos.
- Los banners pueden interceptar clics (y duplicar textos) en tests; descártalos o selecciona con precisión.
- Cada ajuste de texto puede romper el límite de 4 mensajes seguidos: ejecuta `validate` tras cada edición de guion.
- Mantener la hora/fecha del móvil coherentes con tickets, SMS y notas (los puzles dependen de ello).
