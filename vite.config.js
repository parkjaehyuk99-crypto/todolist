import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['todo-touch_ico.png'],
        manifest: {
            name: 'My Todo',
            short_name: 'Todo',
            display: 'standalone',
            background_color: '#ffffff',
            theme_color: '#ffffff',
        }
    })
],
  test: { environment: 'node', include: ['src/**/*.test.js'], setupFiles: ['./src/test/setup.js'] },
});
