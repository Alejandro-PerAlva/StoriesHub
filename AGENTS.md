# AGENTS.md · contexto rápido para agentes

Proyecto: hub estático de historias *found phone* (React + TS + Vite). Motor en `src/`, guion en `story-src/`, salida generada en `public/stories/`.

## Reglas de oro
1. **Nunca edites a mano `public/stories/**/*.json`**: son salida de `story-src/`. Cambia el `.mjs` y ejecuta `npm run story:build`.
2. **Antes de cada commit**: `npm run story:build && npm run validate && npm run build` (los tres limpios).
3. **Rutas con `import.meta.env.BASE_URL`** para todo `fetch` de recursos (GitHub Pages sirve en subruta). Prohibido `/stories/...` absoluto.
4. **Cero assets remotos**: SVG inline (`src/components/Svgs.tsx`) y audio sintetizado (`src/engine/audio.ts`).
5. **Los puzles nunca disparan mensajes de personajes.** Resolver = guardar flag + pista; el jugador decide contárselo (patrón `triggerPuzzle` → `waitFor` → `ask` con la flag).
6. **Cada opción de `choice` debe tener 1-2 mensajes de reacción** y nunca más de 4 mensajes entrantes seguidos sin turno del jugador (lo comprueba `validate`).
7. **Si cambias el esquema de guardado**, sube la versión de la clave en `src/engine/storage.ts` (`...v2` → `v3`).
8. **Git**: usa la configuración `--local` del repo; no toques la configuración global del usuario ni sus credenciales.
9. Este repo es **público**: ni correos, ni rutas absolutas de la máquina, ni claves/tokens en código ni docs.

## Checklist antes de commitear
- [ ] `story:build`, `validate`, `build` OK
- [ ] Sin cambios manuales en `public/stories/` que no vengan de `story-src/`
- [ ] Probado en móvil (390×844) y escritorio (1280×800) sin errores de consola
- [ ] Docs actualizadas si cambió un contrato (tipos, nodos, meta)
- [ ] Sin datos privados en el diff

## Qué leer según la tarea
| Tarea | Documento |
|---|---|
| Tocar motor / tipos / guardado / build | `docs/ARCHITECTURE.md` |
| Cambiar UI, ritmo, apps del teléfono, QA | `docs/DESIGN_AND_UX.md` |
| Crear Caso 02+ o editar guion | `docs/CASE_AUTHORING_GUIDE.md` (+ «Puntos de extensión» de ARCHITECTURE) |
| Entender un porqué / evitar un antipatrón | `docs/DECISIONS.md` |

## Mapa mínimo
`src/engine/` (engine, types, conditions, storage, audio) · `src/components/` (App shell: `Hub`, `Phone`, `Svgs`, `ZoomViewer`) · `src/puzzles/Puzzles.tsx` · `story-src/` (`lib.mjs` DSL, `meta.mjs`, `cap*.mjs`, `index.mjs`, `build.mjs`) · `scripts/validate.mjs`.
