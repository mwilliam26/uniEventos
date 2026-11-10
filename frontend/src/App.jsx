import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import LayoutPublico from './components/layout/LayoutPublico';
import RotaProtegida from './components/RotaProtegida';
import { Carregando } from './components/ui/Spinner';

// Cada página vira um arquivo separado no build (carrega sob demanda)
// Área pública e do participante
const Catalogo = lazy(() => import('./pages/participante/Catalogo'));
const EventoPublico = lazy(() => import('./pages/participante/EventoPublico'));
const MinhasInscricoes = lazy(() => import('./pages/participante/MinhasInscricoes'));
const Perfil = lazy(() => import('./pages/participante/Perfil'));
const Login = lazy(() => import('./pages/auth/Login'));
const Cadastro = lazy(() => import('./pages/auth/Cadastro'));
// Painel administrativo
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

export default function App() {
  return (
    <Routes>
      {/* Público + área do participante */}
      <Route element={<LayoutPublico />}>
        <Route index element={pagina(Catalogo)} />
        <Route path="eventos/:id" element={pagina(EventoPublico)} />
        <Route path="login" element={pagina(Login)} />
        <Route path="cadastro" element={pagina(Cadastro)} />
        <Route path="minhas-inscricoes" element={doParticipante(MinhasInscricoes)} />
        <Route path="perfil" element={doParticipante(Perfil)} />
        <Route path="*" element={pagina(NaoEncontrada)} />
      </Route>

      {/* Painel administrativo (somente admin) */}
      <Route
        path="admin"
        element={
          <RotaProtegida papel="admin">
            <Layout />
          </RotaProtegida>
        }
      >
        <Route index element={pagina(Dashboard)} />
        <Route path="eventos" element={pagina(Eventos)} />
        <Route path="eventos/:id" element={pagina(EventoDetalhe)} />
        <Route path="participantes" element={pagina(Participantes)} />
        <Route path="palestrantes" element={pagina(Palestrantes)} />
        <Route path="inscricoes" element={pagina(Inscricoes)} />
        <Route path="check-in" element={pagina(CheckIn)} />
        <Route path="*" element={pagina(NaoEncontrada)} />
      </Route>
    </Routes>
  );
}
