import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { tokenStorage } from '../services/api';

const AuthContext = createContext(null);

/**
 * Guarda o usuário logado. Ao abrir o site, valida o token salvo com /auth/me.
 * Papéis: "admin" (painel) e "participante" (área do participante).
 */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(() => !!tokenStorage.ler());

  useEffect(() => {
    if (!tokenStorage.ler()) return;
    authService
      .me()
      .then(setUsuario)
      .catch(() => tokenStorage.limpar())
      .finally(() => setCarregando(false));
  }, []);

  const logout = useCallback(() => {
    tokenStorage.limpar();
    setUsuario(null);
  }, []);

  // Token expirado em qualquer requisição -> desloga e avisa
  useEffect(() => {
    const aoExpirar = (e) => {
      if (!tokenStorage.ler()) return;
      logout();
      toast.error(e.detail || 'Sua sessão expirou. Faça login novamente.', { id: 'sessao-expirada' });
    };
    window.addEventListener('auth:expirou', aoExpirar);
    return () => window.removeEventListener('auth:expirou', aoExpirar);
  }, [logout]);

  const entrar = useCallback(({ token, usuario: u }) => {
    tokenStorage.salvar(token);
    setUsuario(u);
    return u;
  }, []);

  const login = useCallback(async (email, senha) => entrar(await authService.login(email, senha)), [entrar]);
  const registro = useCallback(async (dados) => entrar(await authService.registro(dados)), [entrar]);

  /** Atualiza os dados do usuário (ex.: depois de criar o primeiro evento) */
  const recarregarUsuario = useCallback(() => authService.me().then(setUsuario).catch(() => {}), []);

  const valor = useMemo(
    () => ({
      usuario,
      carregando,
      login,
      registro,
      logout,
      atualizarUsuario: setUsuario,
      recarregarUsuario,
      isAdmin: usuario?.papel === 'admin',
      isParticipante: usuario?.papel === 'participante',
      // Já organiza algum evento? (mostra "Meus eventos" no menu)
      isOrganizador: usuario?.papel === 'admin' || usuario?.eventosOrganizados > 0,
    }),
    [usuario, carregando, login, registro, logout, recarregarUsuario]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}

/** Página inicial de cada papel (super admin vai direto ao painel) */
export const inicioDoPapel = (papel) => (papel === 'admin' ? '/painel' : '/');
