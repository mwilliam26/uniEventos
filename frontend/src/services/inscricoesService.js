import api from './api';
import { criarCrudService } from './crudService';

export const inscricoesService = {
  ...criarCrudService('/inscricoes'),
  cancelar: (id) => api.patch(`/inscricoes/${id}/cancelar`).then((r) => r.data),
  presenca: (id, presenca = true) => api.patch(`/inscricoes/${id}/presenca`, { presenca }).then((r) => r.data),
  // Check-in por QR code
  consultarCodigo: (codigo) => api.get(`/inscricoes/codigo/${codigo}`).then((r) => r.data),
  validarCodigo: (codigo) => api.post(`/inscricoes/codigo/${codigo}/validar`).then((r) => r.data),
};
