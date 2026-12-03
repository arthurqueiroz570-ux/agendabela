import { useCallback, useEffect, useState } from 'react';
import { api, fmtHora, hojeLocal, STATUS_TXT } from '../services/api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Agenda() {
  const { usuario } = useAuth();
  const [data, setData] = useState(hojeLocal());
  const [profs, setProfs] = useState([]);
  const [profId, setProfId] = useState('');
  const [lista, setLista] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (usuario.perfil === 'ADMIN') api('/profissionais').then(setProfs).catch(() => {});
  }, [usuario.perfil]);

  const carregar = useCallback(() => {
    const filtro = profId ? `&profissionalId=${profId}` : '';
    api(`/agenda?data=${data}${filtro}`).then((l) => { setLista(l); setErro(''); }).catch((e) => setErro(e.message));
  }, [data, profId]);
  useEffect(carregar, [carregar]);

  async function registrar(id, status) {
    setErro('');
    try {
      await api(`/agendamentos/${id}/status`, { metodo: 'PATCH', corpo: { status } });
      carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <h2>Agenda</h2>
      <div className="filtros">
        <label>Data<input type="date" value={data} onChange={(e) => setData(e.target.value)} /></label>
        {usuario.perfil === 'ADMIN' && (
          <label>Profissional
            <select value={profId} onChange={(e) => setProfId(e.target.value)}>
              <option value="">Todos</option>
              {profs.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </label>
        )}
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {lista.length === 0 && <p>Nenhum atendimento neste dia.</p>}
      {lista.map((a) => {
        const ativo = a.status === 'CONFIRMADO' || a.status === 'PENDENTE';
        const jaComecou = new Date(a.inicio) <= new Date();
        return (
          <article key={a.id} className="cartao">
            <strong>{fmtHora(a.inicio)}</strong> · {a.clienteNome} · {a.servicoNome}
            {usuario.perfil === 'ADMIN' && <span> · {a.profissionalNome}</span>}
            <div><span className={`selo ${a.status}`}>{STATUS_TXT[a.status]}</span></div>
            {ativo && (
              <div className="acoes">
                <button disabled={!jaComecou} onClick={() => registrar(a.id, 'CONCLUIDO')}>Concluído</button>
                <button className="perigo" disabled={!jaComecou} onClick={() => registrar(a.id, 'FALTA')}>Faltou</button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
