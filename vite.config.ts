import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

interface VercelHeaders {
  headers: { source: string; headers: { key: string; value: string }[] }[]
}

// `vite preview` serves the production headers from vercel.json, so the CSP and
// friends are exercised locally before deploying.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as VercelHeaders
const productionHeaders = Object.fromEntries(
  vercel.headers.find((rule) => rule.source === '/(.*)')!.headers.map(({ key, value }) => [key, value]),
)

export default defineConfig({
  plugins: [react()],
  preview: { headers: productionHeaders },
})
