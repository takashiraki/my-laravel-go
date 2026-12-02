import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import { wgslVitePlugin } from '@vgpu/wgsl/loader-vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig, lazyPlugins } from 'vite-plus';

const devServer = devServerConfig();

export default defineConfig({
    lint: {
        ignorePatterns: ['public/**', 'bootstrap/ssr/**', 'storage/**'],
        options: { denyWarnings: true, typeAware: true, typeCheck: true },
    },
    fmt: {
        printWidth: 120,
        tabWidth: 4,
        singleQuote: true,
        ignorePatterns: ['**/*.md', 'resources/views/**'],
    },
    plugins: lazyPlugins(() => [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: false,
            detectTls: false,
        }),
        inertia(),
        react(),
        tailwindcss(),
        wgslVitePlugin(),
    ]),
    server: {
        ...devServer,
        watch: { ignored: ['**/storage/**'] },
    },
});

// 開発用: nginx-proxy 経由で使うための設定 (値は compose.yaml から渡す)
function devServerConfig() {
    const url = process.env.VITE_DEV_URL;
    if (!url) return { host: 'localhost' };
    const { hostname, protocol } = new URL(url);
    const secure = protocol === 'https:';
    return {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        origin: url,
        allowedHosts: [hostname],
        cors: { origin: process.env.APP_URL },
        hmr: { host: hostname, protocol: secure ? 'wss' : 'ws', clientPort: secure ? 443 : 80 },
    };
}
