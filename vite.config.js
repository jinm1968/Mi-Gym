import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative asset URLs, so the dist folder can be dropped at any depth (public_html/,
  // public_html/gym/, …) without a rebuild. Only safe because the app routes by hash
  // (HashRouter): the browser's path never changes, so './assets/…' always resolves against
  // the directory the index.html was served from.
  base: './',
  server: {
    port: 5173
  }
})
