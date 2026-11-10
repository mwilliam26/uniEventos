const { z, objectId, data, booleanoQuery, textoOpcional, paginacao, naoVazio } = require('./common');
const { CATEGORIAS, STATUS_EVENTO } = require('../models/Evento');

const base = z
  .object({
    titulo: z.string().trim().min(3).max(200),
    descricao: textoOpcional(5000),
    data,
    local: textoOpcional(200),
    vagas: z.number().int({ error: 'Deve ser um número inteiro' }).min(1),
    categoria: z.enum(CATEGORIAS).optional(),
    status: z.enum(STATUS_EVENTO).optional(),
    palestrantes: z.array(objectId).max(20).optional(),
  })
  .strict();

const criarEvento = { body: base };

const atualizarEvento = { body: naoVazio(base.partial()) };

const listarEventos = {
  query: z
    .object({
      ...paginacao(['titulo', 'data', 'local', 'vagas', 'categoria', 'status', 'createdAt', 'updatedAt']),
      categoria: z.enum(CATEGORIAS).optional(),
      status: z.enum(STATUS_EVENTO).optional(),
      local: z.string().trim().optional(),
      busca: z.string().trim().optional(),
      dataInicio: data.optional(),
      dataFim: data.optional(),
      meus: booleanoQuery.optional(),
    })
    .refine((q) => !q.dataInicio || !q.dataFim || q.dataInicio <= q.dataFim, {
      message: 'dataInicio deve ser menor ou igual a dataFim',
      path: ['dataInicio'],
    }),
};

const listarInscritos = {
  query: z.object({
    status: z.enum(['confirmada', 'cancelada', 'todas']).default('confirmada'),
  }),
};

module.exports = { criarEvento, atualizarEvento, listarEventos, listarInscritos };
