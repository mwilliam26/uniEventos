import api, { limparParams } from './api';

/** Área do participante: sempre age sobre o participante logado */
export const meService = {
  inscricoes: (params) => api.get('/me/inscricoes', { params: limparParams(params) }).then((r) => r.data),
  inscrever: (evento) => api.post('/me/inscricoes', { evento }).then((r) => r.data),
  cancelar: (id) => api.patch(`/me/inscricoes/${id}/cancelar`).then((r) => r.data),
  perfil: () => api.get('/me/perfil').then((r) => r.data),
  atualizarPerfil: (dados) => api.put('/me/perfil', dados).then((r) => r.data),
};
