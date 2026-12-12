import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

function serveRootSvgsPlugin(): Plugin {
  const rootDir = process.cwd();

  return {
    name: 'serve-root-svgs',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const cleanPath = req.url.split('?')[0];
        if (!/^\/[a-z0-9-]+\.svg$/i.test(cleanPath)) {
          return next();
        }
        const filePath = path.join(rootDir, cleanPath.slice(1));
        if (!fs.existsSync(filePath)) {
          return next();
        }
        res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(fs.readFileSync(filePath));
      });
    },
    generateBundle() {
      for (const entry of fs.readdirSync(rootDir)) {
        if (!entry.endsWith('.svg')) continue;
        const fullPath = path.join(rootDir, entry);
        if (!fs.statSync(fullPath).isFile()) continue;
        this.emitFile({
          type: 'asset',
          fileName: entry,
          source: fs.readFileSync(fullPath),
        });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveRootSvgsPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});
