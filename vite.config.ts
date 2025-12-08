import { crx } from '@crxjs/vite-plugin'
import { defineConfig } from 'vite'

import manifest from './manifest.json'

export default defineConfig({
    plugins: [crx({ manifest })],
    server: {
        port: 5173,
        hmr: {
            host: 'localhost',
            port: 5173,
        },
    },
})
