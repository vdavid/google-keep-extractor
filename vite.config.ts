import { crx } from '@crxjs/vite-plugin'
import { defineConfig } from 'vite'

import manifest from './manifest.json' with { type: 'json' }

// Random high port, so the dev server doesn't collide with other projects on Vite's default 5173.
const devPort = 21847

export default defineConfig({
    plugins: [crx({ manifest })],
    server: {
        host: '127.0.0.1',
        port: devPort,
        strictPort: true,
        ws: {
            host: '127.0.0.1',
            port: devPort,
        },
    },
})
