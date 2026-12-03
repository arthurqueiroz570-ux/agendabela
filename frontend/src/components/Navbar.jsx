import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { usuario, sair } = useAuth();
  const nav = useNavigate();
  const link = ({ isActive }) => (isActive ? 'ativo' : undefined);

  return (
    <header className="topo">
      <strong className="marca">AgendaBela</strong>
      {usuario && (
        <nav>
          {usuario.perfil === 'CLIENTE' && (
            <>
              <NavLink to="/agendar" className={link}>Agendar</NavLink>
              <NavLink to="/meus" className={link}>Meus horários</NavLink>
            </>
          )}
          {usuario.perfil !== 'CLIENTE' && <NavLink to="/agenda" className={link}>Agenda</NavLink>}
          {usuario.perfil === 'ADMIN' && <NavLink to="/admin" className={link}>Painel</NavLink>}
          <button
            className="link"
            onClick={() => {
              sair();
              nav('/login');
            }}
          >
            Sair ({usuario.nome.split(' ')[0]})
          </button>
        </nav>
      )}
    </header>
  );
}
