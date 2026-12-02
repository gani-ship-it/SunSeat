import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Serves Vercel-style /api/* serverless functions during local `vite dev`
 * so Vite never attempts to transform api/*.ts as browser ESM modules.
 */
function localVercelApiPlugin(): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }

        const parsedUrl = new URL(req.url, 'http://localhost');
        const routeName = parsedUrl.pathname.replace(/^\/api\//, '').replace(/\/+$/, '');
        if (!['geocode', 'route', 'weather'].includes(routeName)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: `Unknown API route: ${routeName}` }));
          return;
        }

        try {
          const mod = await server.ssrLoadModule(`/api/${routeName}.ts`);
          const handler = mod.default;
          const query: Record<string, string> = {};
          parsedUrl.searchParams.forEach((v, k) => {
            query[k] = v;
          });

          const apiReq = Object.assign(req, { query });
          const apiRes = {
            statusCode: 200,
            setHeader(name: string, value: string) {
              res.setHeader(name, value);
              return this;
            },
            status(code: number) {
              res.statusCode = code;
              return this;
            },
            json(payload: unknown) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(payload));
              return this;
            },
          };

          await handler(apiReq, apiRes);
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err?.message || 'Local API handler error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [localVercelApiPlugin(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          leaflet: ['leaflet'],
          vendor: ['react', 'react-dom', 'react-router-dom', 'suncalc'],
        },
      },
    },
  },
});
