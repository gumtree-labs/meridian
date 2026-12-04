import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'

// One self-contained HTML file (no service worker) for trying the app from a link.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  resolve: { alias: { 'virtual:pwa-register': fileURLToPath(new URL('./src/pwa-register-stub.ts', import.meta.url)) } },
  build: { outDir: 'dist-single', assetsInlineLimit: 100000000 },
})
