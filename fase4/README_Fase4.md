# AgendaBela — Macro Entrega 4

**Aluno:** Arthur Flávio Queiroz Ramos  
**Professor:** Jeremias Dinamerico Serafim de Araújo

## Aplicação publicada
- Site: https://agendabela-five.vercel.app
- Repositório: https://github.com/arthurqueiroz570-ux/agendabela
- Endpoint de saúde informado: https://agendabela-api.vercel.app/api/saude

## Tecnologias
React 18, Vite, React Router, Node.js, Express, PostgreSQL, JWT, bcryptjs, Zod, Nodemailer e node-cron. Os testes utilizam `node:test`.

## Pré-requisitos
Node.js 20 ou superior e PostgreSQL 14 ou superior (ou Docker).

## Instalação e execução
1. Clone o repositório: `git clone https://github.com/arthurqueiroz570-ux/agendabela.git`
2. Inicie o banco, se usar Docker: `docker compose up -d`
3. No backend: `cd backend`
4. Crie o arquivo de ambiente: `cp .env.example .env`
5. Configure `DATABASE_URL` e `JWT_SECRET` no `.env`. Não publique segredos.
6. Instale: `npm install`
7. Execute: `npm run migrate` e `npm run seed`
8. Inicie a API: `npm run dev`
9. Em outro terminal: `cd frontend`, `npm install`, `npm run dev`

O README existente no repositório informa API local em `http://localhost:3333/api/saude` e frontend Vite em `http://localhost:5173`.

## Testes
No diretório `backend`, execute `npm test` e `npm run lint`. Consulte `TestCasePlan.md` para cenários manuais. Não declare testes aprovados sem executar os comandos e conferir o resultado.

## Variáveis de ambiente e segurança
Use `.env.example` como modelo. Configure segredos somente no ambiente local ou painel da hospedagem. Não compartilhe senhas, tokens, chaves JWT ou credenciais do banco. Não versione `.env`.

## Manutenção
Mantenha dependências atualizadas com cuidado; faça backup do banco antes de mudanças estruturais; consulte logs da API e da hospedagem; execute migrações e testes antes de publicar atualizações.

## Perfis e funcionalidades
- Cliente: cadastro/login, serviços, horários livres, agendamento, cancelamento, reagendamento e histórico.
- Profissional: agenda do dia e registro de atendimento concluído ou falta.
- Administrador: gestão de serviços e profissionais, agenda geral e relatórios.

## Regras documentadas
Impedir horários sobrepostos; respeitar duração do serviço e expediente; cancelamento com antecedência mínima de 2 horas; agendamentos futuros até 60 dias; bloqueio após 3 faltas consecutivas; controle de acesso por perfil; lembrete por e-mail 24 horas antes, conforme configuração do serviço.

## Arquivos da Fase 4
`Apresentacao_Final.pdf`, `Manual_do_Usuario.pdf` e `Relatorio_de_Utilizacao_de_IA.pdf`.
