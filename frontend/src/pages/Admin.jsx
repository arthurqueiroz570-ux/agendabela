import { useCallback, useEffect, useState } from 'react';
import { api, hojeLocal, moeda } from '../services/api.js';

function Servicos() {
  const [lista, setLista] = useState([]);
  const [novo, setNovo] = useState({ nome: '', duracaoMin: 30, preco: 0 });
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    api('/admin/servicos').then(setLista).catch((e) => setErro(e.message));
  }, []);
  useEffect(carregar, [carregar]);

  async function criar(e) {
    e.preventDefault();
    setErro('');
    try {
      await api('/admin/servicos', {
        metodo: 'POST',
        corpo: { nome: novo.nome, duracaoMin: Number(novo.duracaoMin), preco: Number(novo.preco) },
      });
      setNovo({ nome: '', duracaoMin: 30, preco: 0 });
      carregar();
    } catch (err) {
      setErro(err.detalhes?.[0]?.mensagem || err.message);
    }
  }

  async function alternar(s) {
    try {
      await api(`/admin/servicos/${s.id}`, { metodo: 'PUT', corpo: { ativo: !s.ativo } });
      carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <section>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <form className="cartao filtros" onSubmit={criar}>
        <label>Nome<input value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} required /></label>
        <label>Duração (min)<input type="number" min="5" value={novo.duracaoMin} onChange={(e) => setNovo({ ...novo, duracaoMin: e.target.value })} required /></label>
        <label>Preço (R$)<input type="number" min="0" step="0.01" value={novo.preco} onChange={(e) => setNovo({ ...novo, preco: e.target.value })} required /></label>
        <button className="primario">Adicionar serviço</button>
      </form>
      {lista.map((s) => (
        <article key={s.id} className="cartao">
          <strong>{s.nome}</strong> · {s.duracaoMin} min · {moeda(s.preco)}{' '}
          <span className={`selo ${s.ativo ? 'CONFIRMADO' : 'CANCELADO'}`}>{s.ativo ? 'Ativo' : 'Inativo'}</span>
          <div className="acoes"><button onClick={() => alternar(s)}>{s.ativo ? 'Inativar' : 'Reativar'}</button></div>
        </article>
      ))}
    </section>
  );
}

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function Profissionais() {
  const [lista, setLista] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [erro, setErro] = useState('');
  const vazio = { nome: '', email: '', senha: '', especialidade: '', servicoIds: [], dias: [1, 2, 3, 4, 5, 6], m1: '09:00', m2: '12:00', t1: '14:00', t2: '18:00' };
  const [f, setF] = useState(vazio);

  const carregar = useCallback(() => {
    api('/admin/profissionais').then(setLista).catch((e) => setErro(e.message));
  }, []);
  useEffect(() => {
    carregar();
    api('/admin/servicos').then(setServicos).catch(() => {});
  }, [carregar]);

  const alternarLista = (campo, valor) =>
    setF((x) => ({ ...x, [campo]: x[campo].includes(valor) ? x[campo].filter((v) => v !== valor) : [...x[campo], valor] }));

  async function criar(e) {
    e.preventDefault();
    setErro('');
    const expedientes = f.dias.flatMap((d) => [
      { diaSemana: d, horaInicio: f.m1, horaFim: f.m2 },
      { diaSemana: d, horaInicio: f.t1, horaFim: f.t2 },
    ]);
    try {
      await api('/admin/profissionais', {
        metodo: 'POST',
        corpo: { nome: f.nome, email: f.email, senha: f.senha, especialidade: f.especialidade, servicoIds: f.servicoIds, expedientes },
      });
      setF(vazio);
      carregar();
    } catch (err) {
      setErro(err.detalhes?.[0]?.mensagem || err.message);
    }
  }

  async function alternar(p) {
    try {
      await api(`/admin/profissionais/${p.id}`, { metodo: 'PUT', corpo: { ativo: !p.ativo } });
      carregar();
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <section>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <form className="cartao" onSubmit={criar}>
        <h3>Novo profissional</h3>
        <label>Nome<input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} required /></label>
        <label>E-mail<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></label>
        <label>Senha inicial<input type="password" minLength={8} value={f.senha} onChange={(e) => setF({ ...f, senha: e.target.value })} required /></label>
        <label>Especialidade<input value={f.especialidade} onChange={(e) => setF({ ...f, especialidade: e.target.value })} /></label>
        <fieldset><legend>Serviços que realiza</legend>
          {servicos.map((s) => (
            <label key={s.id} className="check"><input type="checkbox" checked={f.servicoIds.includes(s.id)} onChange={() => alternarLista('servicoIds', s.id)} />{s.nome}</label>
          ))}
        </fieldset>
        <fieldset><legend>Dias de trabalho</legend>
          {DIAS.map((d, i) => (
            <label key={d} className="check"><input type="checkbox" checked={f.dias.includes(i)} onChange={() => alternarLista('dias', i)} />{d}</label>
          ))}
        </fieldset>
        <div className="filtros">
          <label>Manhã - início<input type="time" value={f.m1} onChange={(e) => setF({ ...f, m1: e.target.value })} /></label>
          <label>fim<input type="time" value={f.m2} onChange={(e) => setF({ ...f, m2: e.target.value })} /></label>
          <label>Tarde - início<input type="time" value={f.t1} onChange={(e) => setF({ ...f, t1: e.target.value })} /></label>
          <label>fim<input type="time" value={f.t2} onChange={(e) => setF({ ...f, t2: e.target.value })} /></label>
        </div>
        <button className="primario">Cadastrar profissional</button>
      </form>
      {lista.map((p) => (
        <article key={p.id} className="cartao">
          <strong>{p.nome}</strong> · {p.especialidade || 'Profissional'} · {p.email}{' '}
          <span className={`selo ${p.ativo ? 'CONFIRMADO' : 'CANCELADO'}`}>{p.ativo ? 'Ativo' : 'Inativo'}</span>
          <div className="acoes"><button onClick={() => alternar(p)}>{p.ativo ? 'Inativar' : 'Reativar'}</button></div>
        </article>
      ))}
    </section>
  );
}

function Relatorio() {
  const [inicio, setInicio] = useState(hojeLocal(-30));
  const [fim, setFim] = useState(hojeLocal());
  const [r, setR] = useState(null);
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    api(`/relatorios?inicio=${inicio}&fim=${fim}`).then((x) => { setR(x); setErro(''); }).catch((e) => setErro(e.message));
  }, [inicio, fim]);
  useEffect(carregar, [carregar]);

  return (
    <section>
      <div className="filtros">
        <label>De<input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} /></label>
        <label>Até<input type="date" value={fim} onChange={(e) => setFim(e.target.value)} /></label>
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {r && (
        <>
          <div className="indicadores">
            <div className="cartao"><small>Atendimentos</small><strong>{r.atendimentos}</strong></div>
            <div className="cartao"><small>Faltas</small><strong>{r.faltas}</strong></div>
            <div className="cartao"><small>Cancelados</small><strong>{r.cancelados}</strong></div>
            <div className="cartao"><small>Faturamento</small><strong>{moeda(r.faturamento)}</strong></div>
          </div>
          <h3>Por serviço</h3>
          {r.porServico.length === 0 && <p>Sem atendimentos concluídos no período.</p>}
          {r.porServico.map((s) => (
            <article key={s.servico} className="cartao">{s.servico}: {s.atendimentos} atendimento(s) · {moeda(s.faturamento)}</article>
          ))}
        </>
      )}
    </section>
  );
}

export default function Admin() {
  const [aba, setAba] = useState('servicos');
  return (
    <div>
      <h2>Painel administrativo</h2>
      <div className="abas">
        {[['servicos', 'Serviços'], ['profissionais', 'Profissionais'], ['relatorio', 'Relatório']].map(([id, nome]) => (
          <button key={id} className={aba === id ? 'ativo' : ''} onClick={() => setAba(id)}>{nome}</button>
        ))}
      </div>
      {aba === 'servicos' && <Servicos />}
      {aba === 'profissionais' && <Profissionais />}
      {aba === 'relatorio' && <Relatorio />}
    </div>
  );
}
