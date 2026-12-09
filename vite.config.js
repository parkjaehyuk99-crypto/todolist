import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages는 https://<id>.github.io/<저장소명>/ 하위 경로로 서비스된다.
  // 저장소 이름(todolist)과 정확히 일치해야 하며 앞뒤 슬래시가 모두 필요하다.
  base: '/todolist/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'todo-touch_ico.png', 'fonts/*.woff2'],
      manifest: {
        name: 'My Todo',
        short_name: 'Todo',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          {
            src: 'todo-touch_ico.png',
            sizes: '180x180',
            type: 'image/png',
            purpose: 'any',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
    setupFiles: ['./src/test/setup.js'],
  },
});
