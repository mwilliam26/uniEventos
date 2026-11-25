import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import LayoutPublico from './components/layout/LayoutPublico';
import RotaProtegida from './components/RotaProtegida';
import { Carregando } from './components/ui/Spinner';

// Cada página vira um arquivo separado no build (carrega sob demanda)
// Site público e área do participante
const Catalogo = lazy(() => import('./pages/participante/Catalogo'));
const EventoPublico = lazy(() => import('./pages/participante/EventoPublico'));
const MinhasInscricoes = lazy(() => import('./pages/participante/MinhasInscricoes'));
const Perfil = lazy(() => import('./pages/participante/Perfil'));
const CriarEvento = lazy(() => import('./pages/participante/CriarEvento'));
const Login = lazy(() => import('./pages/auth/Login'));
const Cadastro = lazy(() => import('./pages/auth/Cadastro'));
// Painel do organizador
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Eventos = lazy(() => import('./pages/Eventos'));
const EventoDetalhe = lazy(() => import('./pages/EventoDetalhe'));
const Participantes = lazy(() => import('./pages/Participantes'));
const Palestrantes = lazy(() => import('./pages/Palestrantes'));
const Inscricoes = lazy(() => import('./pages/Inscricoes'));
const CheckIn = lazy(() => import('./pages/CheckIn'));
const NaoEncontrada = lazy(() => import('./pages/NaoEncontrada'));

const pagina = (Componente) => (
  <Suspense fallback={<Carregando />}>
    <Componente />
  </Suspense>
);

const doParticipante = (Componente) => <RotaProtegida papel="participante">{pagina(Componente)}</RotaProtegida>;

/** Endereços antigos /admin/... (inclusive QR codes já baixados) passam para /painel/... */
function RedirecionarAdmin() {
  const { pathname, search } = useLocation();
  return <Navigate to={pathname.replace(/^\/admin/, '/painel') + search} replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Autenticação em tela dividida (full-bleed) */}
      <Route path="login" element={pagina(Login)} />
      <Route path="cadastro" element={pagina(Cadastro)} />

      {/* Site público + área do participante */}
      <Route element={<LayoutPublico />}>
        <Route index element={pagina(Catalogo)} />
        <Route path="eventos/:id" element={pagina(EventoPublico)} />
        <Route path="minhas-inscricoes" element={doParticipante(MinhasInscricoes)} />
        <Route path="perfil" element={doParticipante(Perfil)} />
        {/* Primeiro evento de um usuário comum (depois disso ele ganha o painel) */}
        <Route path="criar-evento" element={<RotaProtegida>{pagina(CriarEvento)}</RotaProtegida>} />
        <Route path="*" element={pagina(NaoEncontrada)} />
      </Route>

      {/* Painel do organizador: só para quem organiza algum evento (ou admin); cada um vê só os próprios eventos */}
      <Route
        path="painel"
        element={
          <RotaProtegida organizador>
            <Layout />
          </RotaProtegida>
        }
      >
        <Route index element={pagina(Dashboard)} />
        <Route path="eventos" element={pagina(Eventos)} />
        <Route path="eventos/:id" element={pagina(EventoDetalhe)} />
        <Route path="palestrantes" element={pagina(Palestrantes)} />
        <Route path="inscricoes" element={pagina(Inscricoes)} />
        <Route path="check-in" element={pagina(CheckIn)} />
        <Route path="participantes" element={<RotaProtegida papel="admin">{pagina(Participantes)}</RotaProtegida>} />
        <Route path="*" element={pagina(NaoEncontrada)} />
      </Route>

      <Route path="admin/*" element={<RedirecionarAdmin />} />
    </Routes>
  );
}
