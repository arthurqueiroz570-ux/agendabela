import { useCallback, useEffect, useState } from 'react';
import { api, fmtDataHora, fmtHora, hojeLocal, STATUS_TXT } from '../services/api.js';

function Reagendar({ ag, aoConcluir }) {
  const [data, setData] = useState(hojeLocal(1));
  const [horarios, setHorarios] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api(`/horarios-livres?servicoId=${ag.servicoId}&profissionalId=${ag.profissionalId}&data=${data}`)
      .then(setHorarios)
      .catch((e) => setErro(e.message));
  }, [ag, data]);

  async function mover(inicio) {
    try {
      await api(`/agendamentos/${ag.id}/reagendar`, { metodo: 'PATCH', corpo: { inicio } });
      aoConcluir();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div className="painel">
      <label>Nova data
        <input type="date" value={data} min={hojeLocal()} max={hojeLocal(60)} onChange={(e) => setData(e.target.value)} />
      </label>
      {erro && <p className="erro">{erro}</p>}
      <div className="horarios">
        {horarios.map((h) => (
          <button key={h.inicio} className="hora" onClick={() => mover(h.inicio)}>{fmtHora(h.inicio)}</button>
        ))}
      </div>
      {horarios.length === 0 && <p>Sem horários livres neste dia.</p>}
    </div>
  );
}

export default function Meus() {
  const [lista, setLista] = useState([]);
  const [erro, setErro] = useState('');
  const [aberto, setAberto] = useState(null);

  const carregar = useCallback(() => {
    api('/agendamentos/meus').then(setLista).catch((e) => setErro(e.message));
  }, []);
  useEffect(carregar, [carregar]);

  async function cancelar(id) {
    if (!window.confirm('Cancelar este agendamento?')) return;
    setErro('');
    try {
      await api(`/agendamentos/${id}/cancelar`, { metodo: 'PATCH' });
      carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <h2>Meus agendamentos</h2>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {lista.length === 0 && <p>Você ainda não tem agendamentos.</p>}
      {lista.map((a) => {
        const ativo = a.status === 'CONFIRMADO' || a.status === 'PENDENTE';
        return (
          <article key={a.id} className="cartao">
            <strong>{a.servicoNome}</strong> com {a.profissionalNome}
            <div>{fmtDataHora(a.inicio)} <span className={`selo ${a.status}`}>{STATUS_TXT[a.status]}</span></div>
            {ativo && (
              <div className="acoes">
                <button onClick={() => setAberto(aberto === a.id ? null : a.id)}>Reagendar</button>
                <button className="perigo" onClick={() => cancelar(a.id)}>Cancelar</button>
              </div>
            )}
            {aberto === a.id && <Reagendar ag={a} aoConcluir={() => { setAberto(null); carregar(); }} />}
          </article>
        );
      })}
    </div>
  );
}
