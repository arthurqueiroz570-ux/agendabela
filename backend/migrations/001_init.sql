-- AgendaBela - esquema inicial (ver docs: Modelo de Dados)
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE perfil_usuario AS ENUM ('CLIENTE', 'PROFISSIONAL', 'ADMIN');
CREATE TYPE status_agendamento AS ENUM ('PENDENTE', 'CONFIRMADO', 'CONCLUIDO', 'CANCELADO', 'FALTA');

CREATE TABLE usuarios (
  id          SERIAL PRIMARY KEY,
  nome        VARCHAR(120) NOT NULL,
  email       VARCHAR(160) NOT NULL UNIQUE,
  senha_hash  VARCHAR(100) NOT NULL,
  telefone    VARCHAR(20),
  perfil      perfil_usuario NOT NULL DEFAULT 'CLIENTE',
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE profissionais (
  id            SERIAL PRIMARY KEY,
  usuario_id    INT NOT NULL UNIQUE REFERENCES usuarios(id),
  especialidade VARCHAR(80),
  ativo         BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE servicos (
  id          SERIAL PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  descricao   TEXT,
  duracao_min INT NOT NULL CHECK (duracao_min > 0),
  preco       NUMERIC(8,2) NOT NULL CHECK (preco >= 0),
  ativo       BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE profissional_servico (
  profissional_id INT NOT NULL REFERENCES profissionais(id) ON DELETE CASCADE,
  servico_id      INT NOT NULL REFERENCES servicos(id),
  PRIMARY KEY (profissional_id, servico_id)
);

CREATE TABLE expedientes (
  id              SERIAL PRIMARY KEY,
  profissional_id INT NOT NULL REFERENCES profissionais(id) ON DELETE CASCADE,
  dia_semana      SMALLINT NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  hora_inicio     TIME NOT NULL,
  hora_fim        TIME NOT NULL,
  CHECK (hora_fim > hora_inicio)
);

CREATE TABLE agendamentos (
  id                SERIAL PRIMARY KEY,
  cliente_id        INT NOT NULL REFERENCES usuarios(id),
  profissional_id   INT NOT NULL REFERENCES profissionais(id),
  servico_id        INT NOT NULL REFERENCES servicos(id),
  inicio            TIMESTAMPTZ NOT NULL,
  fim               TIMESTAMPTZ NOT NULL,
  status            status_agendamento NOT NULL DEFAULT 'CONFIRMADO',
  lembrete_enviado  BOOLEAN NOT NULL DEFAULT false,
  criado_em         TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (fim > inicio),
  -- RN01: um profissional nao pode ter dois agendamentos ativos sobrepostos
  CONSTRAINT sem_sobreposicao EXCLUDE USING gist (
    profissional_id WITH =,
    tstzrange(inicio, fim) WITH &&
  ) WHERE (status IN ('PENDENTE', 'CONFIRMADO'))
);

CREATE INDEX idx_agend_prof_inicio ON agendamentos (profissional_id, inicio);
CREATE INDEX idx_agend_cliente ON agendamentos (cliente_id);
