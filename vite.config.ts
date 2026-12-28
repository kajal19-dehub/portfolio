import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { portfolio } from './src/data/portfolio'

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
export default defineConfig({
  plugins: [react(), {
    name: 'portfolio-metadata',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replaceAll('%TITLE%', escape(portfolio.fullName + ' | Developer Portfolio'))
        .replaceAll('%BIO%', escape(portfolio.biography))
        .replace('/images/profile.png', escape(portfolio.profilePhoto))
    }
  }],
  server: { host: '127.0.0.1', fs: { deny: ['.env', '.env.*', '**/.git/**', '**/*.{crt,pem,pdf}', '**/tmp/**'] } },
})
