import api from './api';

export const relatoriosService = {
  resumo: (limite = 5) => api.get('/relatorios/resumo', { params: { limite } }).then((r) => r.data),
};
