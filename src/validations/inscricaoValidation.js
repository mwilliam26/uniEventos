const { z, objectId, booleanoQuery, paginacao, naoVazio } = require('./common');
const { STATUS_INSCRICAO } = require('../models/Inscricao');

const criarInscricao = {
  body: z
    .object({
      participante: objectId,
      evento: objectId,
    })
    .strict(),
};

// participante e evento não podem ser trocados: cancele e crie outra inscrição
const atualizarInscricao = {
  body: naoVazio(
    z
      .object({
        status: z.enum(STATUS_INSCRICAO).optional(),
        presenca: z.boolean().optional(),
      })
      .strict()
  ),
};

const registrarPresenca = {
  body: z
    .object({
      presenca: z.boolean().default(true),
    })
    .strict()
    .prefault({}), // corpo ausente -> aplica presenca = true
};

const listarInscricoes = {
  query: z.object({
    ...paginacao(['dataInscricao', 'status', 'presenca', 'createdAt', 'updatedAt']),
    evento: objectId.optional(),
    participante: objectId.optional(),
    status: z.enum(STATUS_INSCRICAO).optional(),
    presenca: booleanoQuery.optional(),
  }),
};

module.exports = { criarInscricao, atualizarInscricao, registrarPresenca, listarInscricoes };
