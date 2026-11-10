import api, { limparParams } from './api';

/** Gera as funções de CRUD padrão para um recurso da API (ex.: "/eventos"). */
export function criarCrudService(recurso) {
  return {
    listar: (params) => api.get(recurso, { params: limparParams(params) }).then((r) => r.data),
    buscar: (id) => api.get(`${recurso}/${id}`).then((r) => r.data),
    criar: (dados) => api.post(recurso, dados).then((r) => r.data),
    atualizar: (id, dados) => api.put(`${recurso}/${id}`, dados).then((r) => r.data),
    remover: (id) => api.delete(`${recurso}/${id}`),
  };
}
