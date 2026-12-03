import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import routes from './routes/index.js';
import { naoEncontrado, tratarErros } from './middlewares/erro.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', routes);
app.use(naoEncontrado);
app.use(tratarErros);

export default app;
