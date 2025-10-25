import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        'content-script': 'public/content-script.js'
      },
      output: {
        entryFileNames: '[name].js',
        assetFileNames: '[name][extname]'
      }
    },
    minify: false, // Para debugging
    sourcemap: false
  },
  publicDir: false
})
