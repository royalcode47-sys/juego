import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// El build genera un único dist/index.html autocontenido
// (JS y CSS incrustados), fácil de compartir o abrir en cualquier equipo.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 4000,
  },
  server: {
    host: true,
    port: 5173,
  },
})
