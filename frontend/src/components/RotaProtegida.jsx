import { Navigate, useLocation } from 'react-router-dom';
import { inicioDoPapel, useAuth } from '../hooks/useAuth';
import { Carregando } from './ui/Spinner';

/**
 * Libera a rota só para usuários logados com o papel informado.
 * Sem login: vai para /login (e volta para cá depois).
 * Papel diferente: vai para a página inicial do próprio papel.
 */
export default function RotaProtegida({ papel, children }) {
  const { usuario, carregando } = useAuth();
  const { pathname, search } = useLocation();

  if (carregando) return <Carregando texto="Verificando sessão..." />;
  if (!usuario) return <Navigate to={`/login?redirect=${encodeURIComponent(pathname + search)}`} replace />;
  if (papel && usuario.papel !== papel) return <Navigate to={inicioDoPapel(usuario.papel)} replace />;
  return children;
}
