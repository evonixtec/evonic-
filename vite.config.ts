import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __SITE_BUILD_ISO__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'motion/react', 'lucide-react'],
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    hmr: false,
    cors: true,
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  },
  build: {
    // Production optimizations and security hardening
    sourcemap: false, // Turn off sourcemaps in production to avoid leaking source structure
    minify: 'esbuild',
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          if (id.includes('node_modules/d3')) {
            return 'vendor-d3';
          }
          if (id.includes('node_modules/jspdf') || id.includes('node_modules/html2canvas')) {
            return 'vendor-pdf';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-lucide';
          }
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('/src/data/toolsRegistry')) {
            return 'data-tools-registry';
          }
          if (id.includes('/src/data/localClusters')) {
            return 'data-local-clusters';
          }
          if (id.includes('/src/data/blogs')) {
            return 'data-blogs';
          }
          if (id.includes('/src/data/content')) {
            return 'data-content';
          }
          if (id.includes('/src/lib/seo')) {
            return 'lib-seo';
          }
        },
      },
    },
  },
  esbuild: {
    // Turn off debugger statements in production bundles
    drop: process.env.NODE_ENV === 'production' ? ['debugger'] : [],
  },
});
