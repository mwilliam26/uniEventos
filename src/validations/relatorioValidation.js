const { z } = require('./common');

const resumo = {
  query: z.object({
    limite: z.coerce.number().int().min(1).max(50).default(5),
  }),
};

module.exports = { resumo };
