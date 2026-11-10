import api, { limparParams } from './api';
import { criarCrudService } from './crudService';

export const eventosService = {
  ...criarCrudService('/eventos'),
  inscritos: (id, status = 'confirmada') =>
    api.get(`/eventos/${id}/inscritos`, { params: limparParams({ status }) }).then((r) => r.data),
  vagas: (id) => api.get(`/eventos/${id}/vagas`).then((r) => r.data),
};
