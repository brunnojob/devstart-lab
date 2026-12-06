import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => ({
  base: '/devstart-lab/',
  server: {
    allowedHosts: ['terminal.local'],
    port: 5173,
    strictPort: true,
    // Opt in for bind mounts whose filesystem events do not reach Docker.
    watch: loadEnv(mode, '.').VITE_USE_POLLING === 'true' ? { usePolling: true } : undefined
  },
  build: {
    sourcemap: false,
    minify: true
  }
}));
