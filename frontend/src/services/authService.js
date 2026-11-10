import api from './api';

export const authService = {
  login: (email, senha) => api.post('/auth/login', { email, senha }).then((r) => r.data),
  registro: (dados) => api.post('/auth/registro', dados).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data.usuario),
};
