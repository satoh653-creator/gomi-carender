import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 相対パスで出力しておくと、GitHub Pages や Capacitor (Android) でもそのまま動きます
  base: './',
})
