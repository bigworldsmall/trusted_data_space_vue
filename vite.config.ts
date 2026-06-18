import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        // target: 'http://172.16.20.14:8082',
        target: 'http://127.0.0.1:8082',
        changeOrigin: true,
      }
    }
  }
})
