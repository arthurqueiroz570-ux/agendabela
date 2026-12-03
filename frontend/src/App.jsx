import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, paginaInicial } from './AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Agendar from './pages/Agendar.jsx';
import Meus from './pages/Meus.jsx';
import Agenda from './pages/Agenda.jsx';
import Admin from './pages/Admin.jsx';

function Protegida({ perfis, children }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (perfis && !perfis.includes(usuario.perfil)) return <Navigate to={paginaInicial(usuario.perfil)} replace />;
  return children;
}

export default function App() {
  const { usuario } = useAuth();
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/agendar" element={<Protegida perfis={['CLIENTE']}><Agendar /></Protegida>} />
          <Route path="/meus" element={<Protegida perfis={['CLIENTE']}><Meus /></Protegida>} />
          <Route path="/agenda" element={<Protegida perfis={['PROFISSIONAL', 'ADMIN']}><Agenda /></Protegida>} />
          <Route path="/admin" element={<Protegida perfis={['ADMIN']}><Admin /></Protegida>} />
          <Route path="*" element={<Navigate to={usuario ? paginaInicial(usuario.perfil) : '/login'} replace />} />
        </Routes>
      </main>
    </>
  );
}
