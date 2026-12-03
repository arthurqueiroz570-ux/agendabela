import bcrypt from 'bcryptjs';
import pg from 'pg';
import 'dotenv/config';

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const senhaAdmin = process.env.SEED_ADMIN_SENHA || 'Admin@123';
const hash = (s) => bcrypt.hashSync(s, 10);

async function usuario(nome, email, senha, perfil) {
  const r = await client.query(
    `INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES ($1,$2,$3,$4)
     ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome RETURNING id`,
    [nome, email, hash(senha), perfil],
  );
  return r.rows[0].id;
}

await usuario('Administrador', 'admin@agendabela.com', senhaAdmin, 'ADMIN');

const servicos = [
  ['Corte feminino', 'Corte com lavagem', 60, 60],
  ['Corte masculino', 'Corte na máquina ou tesoura', 30, 35],
  ['Manicure', 'Mãos', 45, 30],
  ['Escova', 'Escova modelada', 40, 50],
];
const ids = [];
for (const [nome, desc, dur, preco] of servicos) {
  const ja = await client.query('SELECT id FROM servicos WHERE nome = $1', [nome]);
  if (ja.rows[0]) { ids.push(ja.rows[0].id); continue; }
  const r = await client.query(
    'INSERT INTO servicos (nome, descricao, duracao_min, preco) VALUES ($1,$2,$3,$4) RETURNING id',
    [nome, desc, dur, preco],
  );
  ids.push(r.rows[0].id);
}

for (const [nome, email, esp] of [
  ['Ana Souza', 'ana@agendabela.com', 'Cabelo'],
  ['Carlos Lima', 'carlos@agendabela.com', 'Barbearia'],
]) {
  const uid = await usuario(nome, email, 'Prof@12345', 'PROFISSIONAL');
  const p = await client.query(
    `INSERT INTO profissionais (usuario_id, especialidade) VALUES ($1,$2)
     ON CONFLICT (usuario_id) DO UPDATE SET especialidade = EXCLUDED.especialidade RETURNING id`,
    [uid, esp],
  );
  const pid = p.rows[0].id;
  await client.query('DELETE FROM expedientes WHERE profissional_id = $1', [pid]);
  for (let dia = 1; dia <= 6; dia++) {
    await client.query(
      `INSERT INTO expedientes (profissional_id, dia_semana, hora_inicio, hora_fim)
       VALUES ($1,$2,'09:00','12:00'), ($1,$2,'14:00','18:00')`,
      [pid, dia],
    );
  }
  for (const sid of ids) {
    await client.query(
      'INSERT INTO profissional_servico (profissional_id, servico_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
      [pid, sid],
    );
  }
}

await client.end();
console.log('Seed concluído. Admin: admin@agendabela.com | Profissionais: ana@/carlos@agendabela.com (senha Prof@12345)');
