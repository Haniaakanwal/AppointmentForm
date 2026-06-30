import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/fmapi': {
        target: 'https://fm.idiosol.com',
        changeOrigin: true,
        secure: false,
        // /fmapi/v1/... -> /fmi/data/v1/... (actual FileMaker Data API path)
        rewrite: (path) => path.replace(/^\/fmapi/, '/fmi/data'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            console.log('→ Proxying:', req.method, req.url, '->', proxyReq.path);
            console.log('→ Auth header:', proxyReq.getHeader('authorization'));
          });
          proxy.on('proxyRes', (proxyRes) => {
            console.log('← Response status:', proxyRes.statusCode);
          });
        },
      },
    },
  },
});