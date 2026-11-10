const { z, objectId, textoOpcional, paginacao, naoVazio } = require('./common');
const { STATUS_INSCRICAO } = require('../models/Inscricao');

const listarInscricoes = {
  query: z.object({
    ...paginacao(['dataInscricao', 'status', 'createdAt']),
    status: z.enum(STATUS_INSCRICAO).optional(),
  }),
};

const inscrever = {
  body: z.object({ evento: objectId }).strict(),
};

const atualizarPerfil = {
  body: naoVazio(
    z
      .object({
        nome: z.string().trim().min(2).max(120).optional(),
        curso: textoOpcional(120),
        telefone: z
          .string()
          .trim()
          .regex(/^[\d\s()+-]{8,20}$/, { error: 'Telefone inválido (use apenas números, espaços, parênteses, + ou -)' })
          .optional(),
      })
      .strict()
  ),
};

module.exports = { listarInscricoes, inscrever, atualizarPerfil };
