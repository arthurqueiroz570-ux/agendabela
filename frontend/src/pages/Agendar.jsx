import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtHora, hojeLocal, moeda } from '../services/api.js';

export default function Agendar() {
  const [servicos, setServicos] = useState([]);
  const [profs, setProfs] = useState([]);
  const [servico, setServico] = useState(null);
  const [prof, setProf] = useState(null);
  const [data, setData] = useState(hojeLocal(1));
  const [horarios, setHorarios] = useState([]);
  const [slot, setSlot] = useState(null);
  const [concluido, setConcluido] = useState(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    api('/servicos').then(setServicos).catch((e) => setErro(e.message));
  }, []);

  function escolherServico(s) {
    setServico(s);
    setProf(null);
    setSlot(null);
    setHorarios([]);
    setErro('');
    api(`/profissionais?servicoId=${s.id}`).then(setProfs).catch((e) => setErro(e.message));
  }

  useEffect(() => {
    if (!servico || !prof || !data) return;
    setSlot(null);
    setCarregando(true);
    api(`/horarios-livres?servicoId=${servico.id}&profissionalId=${prof.id}&data=${data}`)
      .then((h) => { setHorarios(h); setErro(''); })
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [servico, prof, data, versao]);

  async function confirmar() {
    setErro('');
    try {
      const a = await api('/agendamentos', {
        metodo: 'POST',
        corpo: { servicoId: servico.id, profissionalId: prof.id, inicio: slot.inicio },
      });
      setConcluido(a);
    } catch (e) {
      setErro(e.message);
      if (e.status === 409) setVersao((v) => v + 1); // horário ocupado: recarrega a lista
    }
  }

  if (concluido) {
    return (
      <div className="cartao estreito">
        <h2>Agendamento confirmado!</h2>
        <p>{concluido.servicoNome} com {concluido.profissionalNome}</p>
        <p><strong>{new Date(concluido.inicio).toLocaleDateString('pt-BR', { dateStyle: 'full', timeZone: 'America/Fortaleza' })} às {fmtHora(concluido.inicio)}</strong></p>
        <p>Enviamos a confirmação por e-mail.</p>
        <Link className="botao primario" to="/meus">Ver meus horários</Link>
      </div>
    );
  }

  return (
    <div>
      <h2>Novo agendamento</h2>
      {erro && <p className="erro" role="alert">{erro}</p>}

      <section className="cartao">
        <h3>1. Escolha o serviço</h3>
        <div className="grade">
          {servicos.map((s) => (
            <button key={s.id} className={`opcao ${servico?.id === s.id ? 'sel' : ''}`} onClick={() => escolherServico(s)}>
              <strong>{s.nome}</strong>
              <span>{moeda(s.preco)} · {s.duracaoMin} min</span>
            </button>
          ))}
        </div>
      </section>

      {servico && (
        <section className="cartao">
          <h3>2. Profissional e horário</h3>
          {profs.length === 0 && <p>Nenhum profissional disponível para este serviço.</p>}
          <div className="grade">
            {profs.map((p) => (
              <button key={p.id} className={`opcao ${prof?.id === p.id ? 'sel' : ''}`} onClick={() => setProf(p)}>
                <strong>{p.nome}</strong>
                <span>{p.especialidade || 'Profissional'}</span>
              </button>
            ))}
          </div>
          {prof && (
            <>
              <label>Data
                <input type="date" value={data} min={hojeLocal()} max={hojeLocal(60)} onChange={(e) => setData(e.target.value)} />
              </label>
              {carregando ? <p>Buscando horários...</p> : horarios.length === 0 ? (
                <p>Sem horários livres neste dia. Tente outra data.</p>
              ) : (
                <div className="horarios">
                  {horarios.map((h) => (
                    <button key={h.inicio} className={`hora ${slot?.inicio === h.inicio ? 'sel' : ''}`} onClick={() => setSlot(h)}>
                      {fmtHora(h.inicio)}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {slot && (
        <section className="cartao">
          <h3>3. Confirmação</h3>
          <p>{servico.nome} com {prof.nome}</p>
          <p>{new Date(slot.inicio).toLocaleDateString('pt-BR', { dateStyle: 'full', timeZone: 'America/Fortaleza' })} às {fmtHora(slot.inicio)}</p>
          <p><strong>{moeda(servico.preco)}</strong></p>
          <button className="primario" onClick={confirmar}>Confirmar agendamento</button>
        </section>
      )}
    </div>
  );
}
