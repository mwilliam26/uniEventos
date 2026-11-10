const { z, textoOpcional } = require('./common');

const email = z.string().trim().toLowerCase().email();
const senha = z.string().min(6).max(72); // 72 = limite do bcrypt

const login = {
  body: z.object({ email, senha: z.string().min(1) }).strict(),
};

const registro = {
  body: z
    .object({
      nome: z.string().trim().min(2).max(120),
      email,
      senha,
      curso: textoOpcional(120),
      telefone: z
        .string()
        .trim()
        .regex(/^[\d\s()+-]{8,20}$/, { error: 'Telefone inválido (use apenas números, espaços, parênteses, + ou -)' })
        .optional(),
    })
    .strict(),
};

module.exports = { login, registro };
