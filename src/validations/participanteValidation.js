const { z, textoOpcional, paginacao, naoVazio } = require('./common');

const base = z
  .object({
    nome: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().email(),
    curso: textoOpcional(120),
    telefone: z
      .string()
      .trim()
      .regex(/^[\d\s()+-]{8,20}$/, { message: 'Telefone inválido (use apenas números, espaços, parênteses, + ou -)' })
      .optional(),
  })
  .strict();

const criarParticipante = { body: base };

const atualizarParticipante = { body: naoVazio(base.partial()) };

const listarParticipantes = {
  query: z.object({
    ...paginacao(['nome', 'email', 'curso', 'createdAt', 'updatedAt']),
    nome: z.string().trim().optional(),
    curso: z.string().trim().optional(),
  }),
};

module.exports = { criarParticipante, atualizarParticipante, listarParticipantes };
