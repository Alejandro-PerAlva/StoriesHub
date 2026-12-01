import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// GitHub Pages sirve el sitio en /StoriesHub/; en local usamos rutas relativas.
export default defineConfig({ base: process.env.GITHUB_ACTIONS ? '/StoriesHub/' : './', plugins: [react()] })
