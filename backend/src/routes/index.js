import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { autenticar, exigirPerfil } from '../middlewares/auth.js';
import { validar, ah } from '../middlewares/validar.js';
import * as auth from '../controllers/auth.controller.js';
import * as servicos from '../controllers/servicos.controller.js';
import * as profs from '../controllers/profissionais.controller.js';
import * as ag from '../controllers/agendamentos.controller.js';

const r = Router();
const ADMIN = exigirPerfil('ADMIN');
const EQUIPE = exigirPerfil('PROFISSIONAL', 'ADMIN');
const limiteAuth = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false });

r.get('/saude', (_req, res) => res.json({ status: 'ok' }));

// Autenticação (RF01)
r.post('/auth/register', limiteAuth, validar(auth.registrarSchema), ah(auth.registrar));
r.post('/auth/login', limiteAuth, validar(auth.loginSchema), ah(auth.login));

// Serviços (RF02, RF08)
r.get('/servicos', ah(servicos.listar));
r.get('/admin/servicos', autenticar, ADMIN, ah(servicos.listarTodos));
r.post('/admin/servicos', autenticar, ADMIN, validar(servicos.criarSchema), ah(servicos.criar));
r.put('/admin/servicos/:id', autenticar, ADMIN, validar(servicos.idSchema, 'params'),
  validar(servicos.atualizarSchema), ah(servicos.atualizar));

// Profissionais (RF09)
r.get('/profissionais', validar(profs.filtroSchema, 'query'), ah(profs.listar));
r.get('/admin/profissionais', autenticar, ADMIN, ah(profs.listarTodos));
r.get('/admin/profissionais/:id', autenticar, ADMIN, validar(profs.idSchema, 'params'), ah(profs.detalhar));
r.post('/admin/profissionais', autenticar, ADMIN, validar(profs.criarSchema), ah(profs.criar));
r.put('/admin/profissionais/:id', autenticar, ADMIN, validar(profs.idSchema, 'params'),
  validar(profs.atualizarSchema), ah(profs.atualizar));

// Agendamentos (RF03 a RF07, RF10, RF11, RF13)
r.get('/horarios-livres', validar(ag.horariosSchema, 'query'), ah(ag.horariosLivres));
r.post('/agendamentos', autenticar, validar(ag.criarSchema), ah(ag.criar));
r.get('/agendamentos/meus', autenticar, ah(ag.meus));
r.patch('/agendamentos/:id/cancelar', autenticar, validar(ag.idSchema, 'params'), ah(ag.cancelar));
r.patch('/agendamentos/:id/reagendar', autenticar, validar(ag.idSchema, 'params'),
  validar(ag.reagendarSchema), ah(ag.reagendar));
r.patch('/agendamentos/:id/status', autenticar, EQUIPE, validar(ag.idSchema, 'params'),
  validar(ag.statusSchema), ah(ag.registrarResultado));
r.get('/agenda', autenticar, EQUIPE, validar(ag.agendaSchema, 'query'), ah(ag.agenda));

// Relatórios (RF12)
r.get('/relatorios', autenticar, ADMIN, validar(ag.relatorioSchema, 'query'), ah(ag.relatorio));

export default r;
