import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
    base: './',
    plugins: [react()],
    envDir: path.resolve(__dirname, 'config/environments'),
    define: {
        __BUILD_ID__: JSON.stringify(process.env.BUILD_BUILDID),
        'process.env': {},
        global: 'globalThis',
    },
    optimizeDeps: {
        include: ['pdfj-dist/build/pdf'],
    },
    build: {
        outDir: 'build',
        sourcemap: true,
    },
    server: {
        proxy: {
            '/in': {
                target: 'https://ob-test.sc.bank.in',
                changeOrigin: true,
                secure: false,
            },
        },
    },
    resolve: {
        alias: [
            {
                find: 'sc-nitro-ui-web/dist/global.css',
                replacement: path.resolve(__dirname, 'node_modules/sc-nitro-ui-web/dist/global.css'),
            },
        ],
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './src/test/setup.ts',
        css: true,
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html', 'lcov'],
            exclude: ['node_modules/', 'build/'],
        },
    },
});

