import app from './app.js';
import { config } from './config/index.js';
import { iniciarJobLembretes } from './jobs/lembretes.js';

app.listen(config.port, () => {
  console.log(`API AgendaBela rodando na porta ${config.port}`);
  iniciarJobLembretes();
});
