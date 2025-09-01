import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initPool } from './config/oracle';
import { router as fotosRouter } from './routes/fotos';

async function bootstrap() {
  await initPool();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/', (_req, res) => res.type('text').send('Space API online. Use /ping ou /api/fotos'));
  app.get('/ping', (_req, res) => res.json({ ok: true, service: 'space-app-backend', ts: new Date().toISOString() }));

  app.use('/api/fotos', fotosRouter);

  const port = Number(process.env.PORT ?? 3001);
  app.listen(port, () => console.log(`API running at http://localhost:${port}`));
}

bootstrap().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
