const { z, textoOpcional, paginacao, naoVazio } = require('./common');

const base = z
  .object({
    nome: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().email(),
    bio: textoOpcional(2000),
    area: textoOpcional(120),
  })
  .strict();

const criarPalestrante = { body: base };

const atualizarPalestrante = { body: naoVazio(base.partial()) };

const listarPalestrantes = {
  query: z.object({
    ...paginacao(['nome', 'email', 'area', 'createdAt', 'updatedAt']),
    nome: z.string().trim().optional(),
    area: z.string().trim().optional(),
  }),
};

module.exports = { criarPalestrante, atualizarPalestrante, listarPalestrantes };
