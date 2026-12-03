import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth, paginaInicial } from '../AuthContext.jsx';

export default function Login() {
  const { usuario, entrar } = useAuth();
  const nav = useNavigate();
  const [modoCadastro, setModoCadastro] = useState(false);
  const [form, setForm] = useState({ nome: '', email: '', senha: '', telefone: '' });
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={paginaInicial(usuario.perfil)} replace />;

  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const corpo = modoCadastro ? form : { email: form.email, senha: form.senha };
      const r = await api(modoCadastro ? '/auth/register' : '/auth/login', { metodo: 'POST', corpo });
      entrar(r);
      nav(paginaInicial(r.usuario.perfil));
    } catch (err) {
      setErro(err.detalhes?.[0]?.mensagem || err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="cartao estreito" onSubmit={enviar}>
      <h2>{modoCadastro ? 'Criar conta' : 'Entrar'}</h2>
      {modoCadastro && (
        <>
          <label>Nome completo<input value={form.nome} onChange={set('nome')} required minLength={3} /></label>
          <label>Telefone (opcional)<input value={form.telefone} onChange={set('telefone')} inputMode="tel" /></label>
        </>
      )}
      <label>E-mail<input type="email" value={form.email} onChange={set('email')} required /></label>
      <label>Senha<input type="password" value={form.senha} onChange={set('senha')} required minLength={modoCadastro ? 8 : 1} /></label>
      {modoCadastro && <small>Mínimo de 8 caracteres.</small>}
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="primario" disabled={enviando}>{enviando ? 'Aguarde...' : modoCadastro ? 'Cadastrar' : 'Entrar'}</button>
      <button type="button" className="link" onClick={() => { setModoCadastro(!modoCadastro); setErro(''); }}>
        {modoCadastro ? 'Já tenho conta' : 'Criar conta'}
      </button>
    </form>
  );
}
