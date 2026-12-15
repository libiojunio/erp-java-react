import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'full-reload-always',
      handleHotUpdate({ server }) {
        server.ws.send({ type: 'full-reload' });
        return [];
      },
    },
    {
      name: 'fix-rolldown-jsx-warning',
      enforce: 'post',
      configResolved(config) {
        // Remove a chave 'jsx' incompatível injetada pelo @vitejs/plugin-react sob rollupOptions no Rolldown (Vite 8)
        if (config.optimizeDeps?.rollupOptions) {
          delete (config.optimizeDeps.rollupOptions as Record<string, unknown>).jsx;
        }
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: 'vendor-icons',
              test: /[\\/]node_modules[\\/]@mui[\\/]icons-material[\\/]/,
              priority: 35,
            },
            {
              name: 'vendor-datagrid',
              test: /[\\/]node_modules[\\/]@mui[\\/]x-data-grid[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-mui',
              test: /[\\/]node_modules[\\/](@mui[\\/](material|system|utils|private-theming)|@emotion)[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-app',
              test: /[\\/]node_modules[\\/](@tanstack|axios|react-hook-form|zod|@hookform)[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    watch: {
      usePolling: true,
      interval: 300,
    },
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
