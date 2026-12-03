import { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

function lerUsuario() {
  try {
    return JSON.parse(localStorage.getItem('usuario'));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(lerUsuario);

  const entrar = ({ token, usuario: u }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(u));
    setUsuario(u);
  };
  const sair = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  return <Ctx.Provider value={{ usuario, entrar, sair }}>{children}</Ctx.Provider>;
}

export const paginaInicial = (perfil) =>
  perfil === 'ADMIN' ? '/admin' : perfil === 'PROFISSIONAL' ? '/agenda' : '/agendar';
