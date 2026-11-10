/**
 * Executa uma consulta paginada e ordenada.
 * @param {import('mongoose').Model} Model
 * @param {object} filtro    filtro do MongoDB
 * @param {{page:number, limit:number, sort?:string}} opcoes
 * @param {object|string|Array} [populate]
 * @returns {Promise<{total:number,page:number,limit:number,totalPaginas:number,dados:Array}>}
 */
async function paginar(Model, filtro, { page, limit, sort }, populate) {
  // "-data,titulo" -> "-data titulo" (sintaxe do Mongoose)
  const ordenacao = sort ? sort.split(',').join(' ') : '-createdAt';

  let consulta = Model.find(filtro)
    .sort(ordenacao)
    .skip((page - 1) * limit)
    .limit(limit);
  if (populate) consulta = consulta.populate(populate);

  const [dados, total] = await Promise.all([consulta, Model.countDocuments(filtro)]);

  return {
    total,
    page,
    limit,
    totalPaginas: Math.ceil(total / limit),
    dados,
  };
}

/** Escapa caracteres especiais para uso seguro em RegExp (busca por texto). */
function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Cria um filtro de busca parcial e sem diferenciar maiúsculas/minúsculas. */
function contem(texto) {
  return { $regex: escaparRegex(texto), $options: 'i' };
}

module.exports = { paginar, escaparRegex, contem };
