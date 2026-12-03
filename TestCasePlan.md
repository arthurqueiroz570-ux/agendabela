# Plano e Casos de Teste - AgendaBela

## 1. Objetivo e escopo
Verificar se o AgendaBela cumpre os requisitos funcionais e as regras de negócio priorizadas no MVP (itens
*Must* e *Should* do Product Backlog): autenticação, agendamento, cancelamento/reagendamento, agenda do
profissional, gestão administrativa e relatórios.

## 2. Estratégia
| Nível | Ferramenta | O que cobre |
|---|---|---|
| Unitário (automatizado) | `node:test` (`npm test` em `backend/`) | Cálculo de horários livres e regras RN03, RN04, RN05 |
| Ponta a ponta (manual) | Navegador + API rodando com banco real | Fluxos completos de cada perfil, RN01 e RN06 |

**Ambiente:** Node.js 20+, PostgreSQL 14+, dados do `npm run seed`. **Fuso das regras:** America/Fortaleza (UTC-3).

## 3. Critérios de validação
- Todos os testes automatizados aprovados.
- Todos os casos manuais de prioridade Alta aprovados.
- Nenhum defeito crítico (que impeça agendar) em aberto.

## 4. Casos de teste automatizados
Arquivos: `backend/tests/slots.test.js` e `backend/tests/regras.test.js`.

| ID | Requisito / Regra | Cenário | Resultado esperado |
|---|---|---|---|
| CT-01 | RF03, RN02 | Gerar horários de um serviço de 60 min em dia útil | Só horários dentro do expediente; nenhum no almoço; último às 17:00 |
| CT-02 | RN01 | Existe agendamento das 10:00 às 11:00 | 10:00 e 09:15/10:45 não aparecem; 09:00 e 11:00 aparecem |
| CT-03 | RF03 | Dia sem expediente (domingo) | Lista vazia |
| CT-04 | RN04 | Horários que já passaram | Não são oferecidos |
| CT-05 | RN04 | Agendar no passado | Rejeitado (código RN04) |
| CT-06 | RN04 | Agendar com mais de 60 dias | Rejeitado (código RN04) |
| CT-07 | RN04 | Agendar dentro da janela (2 a 59 dias) | Aceito |
| CT-08 | RN03 | Cancelar com 2 h ou mais de antecedência | Permitido |
| CT-09 | RN03 | Cancelar com menos de 2 h | Não permitido |
| CT-10 | RN05 | Três últimas faltas consecutivas | Cliente bloqueado |
| CT-11 | RN05 | Faltas intercaladas ou menos de 3 | Cliente não bloqueado |

## 5. Casos de teste manuais (ponta a ponta)
Prioridade: A = alta, M = média.

| ID | Pri. | Requisito | Passos | Resultado esperado |
|---|---|---|---|---|
| CT-12 | A | RF01 | Cadastrar cliente com e-mail e senha de 8+ caracteres | Conta criada e usuário logado na tela de agendamento |
| CT-13 | A | RF01 | Cadastrar com e-mail já existente | Mensagem "E-mail já cadastrado" |
| CT-14 | A | RF01 | Login com senha errada | Mensagem de credenciais inválidas; sem acesso |
| CT-15 | A | RF02 | Abrir "Agendar" | Lista de serviços com preço e duração |
| CT-16 | A | RF03, RF04 | Escolher serviço, profissional, data e horário; confirmar | Tela de confirmação; agendamento no histórico; e-mail no console |
| CT-17 | A | RN01 | Dois clientes tentam o mesmo horário (segundo com a tela já aberta) | Segundo recebe "Horário indisponível" e a lista é atualizada |
| CT-18 | A | RF05, RN03 | Cancelar agendamento com 2 h ou mais de antecedência | Status Cancelado; horário volta a ficar livre |
| CT-19 | A | RN03 | Cancelar agendamento que começa em menos de 2 h | Mensagem de bloqueio da regra |
| CT-20 | M | RF05 | Reagendar para outro horário livre | Agendamento muda de data/hora |
| CT-21 | A | RN06 | Logado como cliente, abrir `/admin` pela URL | Redirecionado para a tela de cliente |
| CT-22 | A | RN06 | Cliente chama `GET /api/admin/servicos` (token de cliente) | HTTP 403 |
| CT-23 | A | RF07 | Logar como profissional (ana@) | Vê apenas a própria agenda |
| CT-24 | A | RF11 | Marcar atendimento já iniciado como "Faltou" | Status Faltou; botões deixam de aparecer |
| CT-25 | M | RF11 | Tentar marcar resultado de atendimento futuro | Botões desabilitados / API retorna erro |
| CT-26 | A | RF08 | Admin cria serviço e o inativa | Novo serviço aparece ao cliente; após inativar, some |
| CT-27 | A | RF09 | Admin cadastra profissional com serviços e expediente | Profissional aparece no agendamento e gera horários |
| CT-28 | M | RF12 | Admin abre relatório com atendimentos concluídos | Totais e faturamento por serviço conferem |
| CT-29 | M | RF06 | Agendar para daqui a menos de 24 h e aguardar o job horário (ou chamar `enviarLembretes()`) | E-mail de lembrete no console e envio registrado uma única vez |
| CT-30 | M | RN05 | Cliente com 3 faltas consecutivas tenta agendar | HTTP 403 com mensagem da RN05 |
| CT-31 | M | RNF03 | Enviar dados inválidos (e-mail mal formado, data errada) à API | HTTP 400 com detalhes por campo |

## 6. Resultados da execução

### 6.1 Testes automatizados
| Data | Comando | Resultado |
|---|---|---|
| Geração do código (ambiente do assistente, Node 22) | `npm test` | 16 testes executados, 16 aprovados, 0 falhas |
| *(preencher)* | `npm test` | *(preencher com o resultado na máquina da equipe)* |

### 6.2 Testes manuais
Preencher após executar cada caso (Aprovado / Reprovado), com data e observação. Anexar prints na pasta `docs/evidencias/`.

| ID | Resultado | Data | Observações / evidência |
|---|---|---|---|
| CT-12 | | | |
| CT-13 | | | |
| CT-14 | | | |
| CT-15 | | | |
| CT-16 | | | |
| CT-17 | | | |
| CT-18 | | | |
| CT-19 | | | |
| CT-20 | | | |
| CT-21 | | | |
| CT-22 | | | |
| CT-23 | | | |
| CT-24 | | | |
| CT-25 | | | |
| CT-26 | | | |
| CT-27 | | | |
| CT-28 | | | |
| CT-29 | | | |
| CT-30 | | | |
| CT-31 | | | |

## 7. Registro de defeitos
| # | Caso | Descrição | Gravidade | Correção (commit) | Status |
|---|---|---|---|---|---|
| | | | | | |
