import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), {
    name: 'doserx-lazy-translations',
    enforce: 'pre',
    transform(code, id) {
      // Clinical translations are already served in versioned, on-demand language chunks.
      if (!/\/data\/(december|limits)\.json$/.test(id)) return
      const rows = JSON.parse(code).map(row => Object.fromEntries(
        Object.entries(row).map(([k,v]) => [k, Array.isArray(v) ? [v[0]] : v]),
      ))
      return {code:JSON.stringify(rows), map:null}
    },
  }],
})
