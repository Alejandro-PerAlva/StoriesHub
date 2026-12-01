# Found Phone · Hub de historias interactivas

Hub estático de historias interactivas tipo *found phone*: el jugador encuentra el móvil de otra persona y reconstruye la trama leyendo chats, fotos, notas y llamadas, resolviendo puzles y respondiendo mensajes. Todo corre en el navegador (sin backend, sin assets remotos) y se despliega como sitio estático en GitHub Pages.

- **Demo:** https://alejandro-peralva.github.io/StoriesHub/
- **Stack:** Vite 5 · React 18 · TypeScript · Tailwind 3 · lucide-react · Web Audio API.
- **Contenido actual:** `caso-01` (3 capítulos, 5 puzles, 8 finales) + una tarjeta «Próximamente».

## Quickstart

```bash
npm install
npm run story:build   # story-src/*.mjs  ->  public/stories/**.json  (+ index.json)
npm run validate      # integridad del grafo, assets, 8 finales, puzles
npm run dev           # http://localhost:5173
npm run build         # tsc --noEmit + vite build  ->  dist/
```

Orden obligatorio antes de commitear: `story:build` → `validate` → `build`.

| Script | Qué hace |
|---|---|
| `dev` | Servidor Vite (`base: './'`) |
| `build` | Typecheck + build de producción. Con `GITHUB_ACTIONS` definido usa `base: '/StoriesHub/'` |
| `preview` | Sirve `dist/` (ver nota en `docs/DESIGN_AND_UX.md` §QA) |
| `story:build` | Genera los JSON a partir de `story-src/` |
| `validate` | Valida los JSON generados de `caso-01` |

## Mapa de la documentación

| Documento | Léelo para… |
|---|---|
| [`AGENTS.md`](AGENTS.md) / [`CLAUDE.md`](CLAUDE.md) | Reglas de oro y checklist (agentes CLI) |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Motor, contratos de datos, guardado, build, validador, **puntos de extensión** |
| [`docs/DESIGN_AND_UX.md`](docs/DESIGN_AND_UX.md) | Filosofía «Teléfono vivo», ritmo de chat, puzles desacoplados, QA |
| [`docs/CASE_AUTHORING_GUIDE.md`](docs/CASE_AUTHORING_GUIDE.md) | Crear un caso nuevo de cero |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | Por qué se hizo así y qué no repetir |

## Despliegue

Cada push a `main` ejecuta `.github/workflows/deploy.yml`: `npm ci` → `story:build` → `validate` → `build` → publica `dist/` con las acciones oficiales de GitHub Pages. En *Settings → Pages* la fuente debe ser **GitHub Actions**.
