import axios from 'axios';

const CHAVE_TOKEN = 'unieventos.token';

/** Token JWT salvo no navegador (localStorage pode falhar em modo privado) */
export const tokenStorage = {
  ler: () => {
    try {
      return localStorage.getItem(CHAVE_TOKEN);
    } catch {
      return null;
    }
  },
  salvar: (token) => {
    try {
      localStorage.setItem(CHAVE_TOKEN, token);
    } catch {
      /* sem persistência: a sessão dura até fechar a aba */
    }
  },
  limpar: () => {
    try {
      localStorage.removeItem(CHAVE_TOKEN);
    } catch {
      /* ignora */
    }
  },
};

/** Cliente HTTP compartilhado. A URL vem de VITE_API_URL (frontend/.env). */
const api = axios.create({
  // Sem VITE_API_URL, usa /api no mesmo domínio (deploy na Vercel com front + API juntos)
  baseURL: import.meta.env.VITE_API_URL || '/api',
  // Folga para o "cold start" da função serverless + conexão com o banco
  timeout: 30000,
});

// Envia o token em todas as requisições
api.interceptors.request.use((config) => {
  const token = tokenStorage.ler();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Converte qualquer falha em um Error com mensagem amigável.
 * A API responde: { sucesso: false, erro: { status, mensagem, detalhes } }
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const erroApi = error.response?.data?.erro;
    let mensagem;

    if (erroApi?.mensagem) {
      mensagem = erroApi.mensagem;
    } else if (error.code === 'ECONNABORTED') {
      mensagem = 'A API demorou demais para responder. Tente novamente.';
    } else if (!error.response) {
      mensagem = 'Não foi possível conectar à API. Verifique se o back-end está rodando.';
    } else {
      mensagem = `Erro inesperado (${error.response.status})`;
    }

    // Sessão expirada/inválida: avisa o AuthProvider para deslogar
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      window.dispatchEvent(new CustomEvent('auth:expirou', { detail: mensagem }));
    }

    const err = new Error(mensagem);
    err.status = error.response?.status;
    err.detalhes = erroApi?.detalhes || [];
    return Promise.reject(err);
  }
);

/** Remove parâmetros vazios antes de enviar a query string */
export function limparParams(params = {}) {
  return Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));
}

export default api;
