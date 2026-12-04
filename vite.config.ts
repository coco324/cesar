import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  // En local (npm run dev), les appels /api partent vers le serveur de la VM
  server: { proxy: { '/api': 'http://192.168.12.206' } },
})
