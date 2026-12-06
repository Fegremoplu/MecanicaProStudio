import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/agent/diagnose', async (req, res) => {
    const { runDiagnosticAgent } = await import('./src/server/agentService.ts');
    const result = await runDiagnosticAgent(req.body);
    res.status(result.statusCode).json(result.body);
  });

  app.post('/api/agent/chat', async (req, res) => {
    const { runDiagnosticChat } = await import('./src/server/agentService.ts');
    const result = await runDiagnosticChat(req.body);
    res.status(result.statusCode).json(result.body);
  });

  if (process.env.NODE_ENV !== 'production') {
    let viteMiddlewarePromise: Promise<express.RequestHandler> | null = null;
    const getViteMiddleware = () => {
      if (!viteMiddlewarePromise) {
        viteMiddlewarePromise = import('vite').then(async ({ createServer }) => {
          const vite = await createServer({
            server: { middlewareMode: true },
            appType: 'spa',
          });
          return vite.middlewares as unknown as express.RequestHandler;
        });
      }
      return viteMiddlewarePromise;
    };

    // Start warming up Vite immediately without blocking port 3000 binding.
    void getViteMiddleware();

    app.use(async (req, res, next) => {
      try {
        const middlewares = await getViteMiddleware();
        middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MecánicaPro Studio server:', err);
  process.exit(1);
});
