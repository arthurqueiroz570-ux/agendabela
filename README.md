# AgendaBela

Sistema web de agendamento para salões de beleza. Clientes escolhem serviço, profissional e horário em poucos
toques; o salão gerencia agenda, serviços, profissionais e relatórios.

Projeto da disciplina **Vibe Coding Project** (Macro Entrega 3). Autor: Arthur Flávio Queiroz Ramos.

## Funcionalidades

| Perfil | O que faz |
|---|---|
| Cliente | Cadastro/login, ver serviços, ver horários livres, agendar, cancelar, reagendar, histórico |
| Profissional | Ver a própria agenda do dia, marcar atendimento como concluído ou falta |
| Administrador | Gerenciar serviços e profissionais (com expediente), ver a agenda geral, relatórios |

Regras de negócio implementadas: RN01 (sem horários sobrepostos, garantido também por restrição no banco),
RN02 (duração e expediente), RN03 (cancelar com 2 h ou mais de antecedência), RN04 (somente datas futuras, até 60
dias), RN05 (bloqueio após 3 faltas consecutivas), RN06 (controle de acesso por perfil), RN07 (lembrete 24 h antes).

## Tecnologias

- **Frontend:** React 18, Vite, React Router, CSS puro (responsivo, pensado para celular)
- **Backend:** Node.js 20+, Express, PostgreSQL (`pg`), JWT, bcryptjs, Zod, Nodemailer, node-cron, Helmet
- **Testes:** `node:test` (executor nativo do Node, sem dependências extras)
- **CI:** GitHub Actions (lint, testes e build)

## Como executar

Pré-requisitos: Node.js 20+ e PostgreSQL 14+ (ou Docker).

```bash
# 1. Banco de dados (opção com Docker)
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env        # edite JWT_SECRET e, se precisar, DATABASE_URL
npm install
npm run migrate             # cria as tabelas
npm run seed                # dados de exemplo
npm run dev                 # http://localhost:3333/api/saude

# 3. Frontend (outro terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

### Usuários criados pelo seed

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@agendabela.com | Admin@123 |
| Profissional | ana@agendabela.com | Prof@12345 |
| Profissional | carlos@agendabela.com | Prof@12345 |

Clientes são criados pelo cadastro na tela de login. Sem `SMTP_HOST`, os e-mails (confirmação e lembrete)
aparecem no console do backend.

## Testes

```bash
cd backend
npm test        # testes unitários das regras de negócio e do cálculo de horários
npm run lint
```

O plano completo, com cenários manuais de ponta a ponta, está em [`TestCasePlan.md`](./TestCasePlan.md).

## Estrutura

```
backend/
  migrations/      esquema SQL
  scripts/         migrate.js e seed.js
  src/routes · controllers · services · repositories · middlewares · jobs
  tests/           testes automatizados
frontend/src/      pages · components · services
docs/              artefatos das Fases 1 e 2 (PDF)
```

## API (resumo)

Prefixo `/api`. Autenticação por `Authorization: Bearer <token>`.

| Método e rota | Descrição | Acesso |
|---|---|---|
| POST /auth/register, /auth/login | Cadastro e login | Público |
| GET /servicos | Serviços ativos | Público |
| GET /profissionais?servicoId= | Profissionais que realizam o serviço | Público |
| GET /horarios-livres?servicoId&profissionalId&data | Horários livres | Público |
| POST /agendamentos | Cria agendamento | Logado |
| GET /agendamentos/meus | Histórico do cliente | Logado |
| PATCH /agendamentos/:id/cancelar · /reagendar | Cancelar ou reagendar | Dono ou admin |
| PATCH /agendamentos/:id/status | Concluído ou falta | Profissional/Admin |
| GET /agenda?data&profissionalId | Agenda do dia | Profissional/Admin |
| GET/POST/PUT /admin/servicos | Gestão de serviços | Admin |
| GET/POST/PUT /admin/profissionais | Gestão de profissionais | Admin |
| GET /relatorios?inicio&fim | Relatório | Admin |

## Uso de Inteligência Artificial

O código-base foi gerado com apoio do assistente Claude (Anthropic) a partir da arquitetura e dos requisitos das
Fases 1 e 2, e revisado pela equipe. Detalhes em [`Registro_de_Utilização_da_IA.pdf`](./Registro_de_Utilização_da_IA.pdf).
