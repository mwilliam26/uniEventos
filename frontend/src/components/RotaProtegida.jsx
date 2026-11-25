import { Navigate, useLocation } from 'react-router-dom';
import { inicioDoPapel, useAuth } from '../hooks/useAuth';
import { Carregando } from './ui/Spinner';

/**
 * Libera a rota só para usuários logados.
 * - papel: exige um papel específico ("participante" ou "admin").
 * - organizador: exige que a pessoa já organize ao menos um evento (ou seja admin).
 *   Quem ainda não organiza nada vai para /criar-evento.
 * Sem login: vai para /login (e volta para cá depois).
 */
export default function RotaProtegida({ papel, organizador = false, children }) {
  const { usuario, carregando, isOrganizador } = useAuth();
  const { pathname, search } = useLocation();

  if (carregando) return <Carregando texto="Verificando sessão..." />;
  if (!usuario) return <Navigate to={`/login?redirect=${encodeURIComponent(pathname + search)}`} replace />;
  if (papel && usuario.papel !== papel) return <Navigate to={inicioDoPapel(usuario.papel)} replace />;
  if (organizador && !isOrganizador) return <Navigate to="/criar-evento" replace />;
  return children;
}
