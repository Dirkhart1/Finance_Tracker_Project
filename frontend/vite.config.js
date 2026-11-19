import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "../backend/static", // Compile React files into Flask's static/ folder
    emptyOutDir: true,
    sourcemap: true,
  },
  server: {
    proxy: {
      "/api": {
        target: "http://backend:5000",
        changeOrigin: true
      },
      "/login": {
        target: "http://backend:5000",
        changeOrigin: true
      },
      "/register": {
        target: "http://backend:5000",
        changeOrigin: true
      },
      "/me": {
        target: "http://backend:5000",
        changeOrigin: true
      },
      "/logout": {
        target: "http://backend:5000",
        changeOrigin: true
      },
    },
    host: true, // Allow access from network
    allowedHosts: ["finance.osscsuf.org"],
  }
})
