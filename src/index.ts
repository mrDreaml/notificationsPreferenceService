import express from 'express';
import registerRoutes from './routes/index.ts';
import './config/db.ts';

export const createApp = () => {
  const app = express();

  app.use(express.json());
  registerRoutes(app);

  return app;
};

if (process.env.NODE_ENV !== 'test') {
  const app = createApp();
  const port = Number(process.env.PORT ?? 3000);

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on port ${port}`);
  });
}
