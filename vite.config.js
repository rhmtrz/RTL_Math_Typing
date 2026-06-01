import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the app from /<repo>/. The deploy workflow sets
  // BASE_PATH; local dev/build/preview default to root.
  base: process.env.BASE_PATH || '/',
  plugins: [svelte()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.js'],
    globals: true,
  },
})
