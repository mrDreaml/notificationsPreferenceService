import express from 'express';
import registerRoutes from './routes/index.ts';
import './config/db.ts';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json());

app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on port ${port}`);
});

registerRoutes(app);