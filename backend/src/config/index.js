import 'dotenv/config';

function obrigatoria(nome) {
  const v = process.env[nome];
  if (!v) throw new Error(`Variável de ambiente obrigatória ausente: ${nome} (veja .env.example)`);
  return v;
}

export const config = {
  port: Number(process.env.PORT) || 3333,
  databaseUrl: obrigatoria('DATABASE_URL'),
  jwtSecret: obrigatoria('JWT_SECRET'),
  jwtExpires: process.env.JWT_EXPIRES || '8h',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'AgendaBela <nao-responda@agendabela.local>',
  },
};
