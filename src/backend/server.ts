import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from "path";
import { initPool} from './config/oracle';
import { router as fotosRouter } from './routes/fotos';


async function bootstrap() {
  await initPool();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/', (_req, res) => res.type('text').send('Space API online. Use /ping ou /api/fotos'));
  app.get('/ping', (_req, res) => res.json({ ok: true, service: 'space-app-backend', ts: new Date().toISOString() }));

  app.use('/api/fotos', fotosRouter);

    // erro global (depois das rotas)
  app.use((err: any, _req: any, res: any, _next: any) => {
    // loga stack no backend
    console.error("ERR:", err && (err.stack || err));

    // responde de forma padronizada
    res.status(err.status || 500).json({
      error: err?.message || "Erro interno",
      code: err?.code,
    });
  });


  const port = Number(process.env.PORT ?? 3001);
  app.listen(port, () => console.log(`API running at http://localhost:${port}`));
}

bootstrap().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
