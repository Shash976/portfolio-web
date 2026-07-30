import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// PORT is honoured so a second dev server (a parallel session, a preview tool)
// can be told which port to take instead of silently drifting to the next free
// one. Falls back to Vite's default when nothing sets it.
export default defineConfig({
  plugins: [react()],
  server: { port: Number(process.env.PORT) || 5173 },
})
