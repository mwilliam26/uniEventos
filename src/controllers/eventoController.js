const Evento = require('../models/Evento');
const Palestrante = require('../models/Palestrante');
const Inscricao = require('../models/Inscricao');
const AppError = require('../utils/AppError');
const { paginar, contem } = require('../utils/paginacao');
const { contarConfirmadas, resumoVagas } = require('../utils/regrasInscricao');
const { ehAdmin, garantirDono } = require('../utils/permissoes');

const POPULATE_PALESTRANTES = [
  { path: 'palestrantes', select: 'nome email area' },
  { path: 'organizador', select: 'nome' }, // só o nome do organizador é público
];

async function buscarOuFalhar(id) {
  const evento = await Evento.findById(id);
  if (!evento) throw new AppError(404, 'Evento não encontrado');
  return evento;
}

/**
 * Remove IDs repetidos e garante que todos os palestrantes existem
 * e pertencem ao organizador do evento.
 */
async function validarPalestrantes(ids, organizadorId) {
  if (!ids) return undefined;
  const unicos = [...new Set(ids)];
  const filtro = { _id: { $in: unicos } };
  if (organizadorId) filtro.criadoPor = organizadorId; // null = super admin (qualquer palestrante)
  const encontrados = await Palestrante.find(filtro).select('_id').lean();
  if (encontrados.length !== unicos.length) {
    const existentes = new Set(encontrados.map((p) => String(p._id)));
    const faltando = unicos.filter((id) => !existentes.has(id));
    throw new AppError(
      404,
      'Um ou mais palestrantes informados não foram encontrados',
      faltando.map((id) => ({ campo: 'palestrantes', mensagem: `Palestrante ${id} não encontrado` }))
    );
  }
  return unicos;
}

/** Se a data for só "AAAA-MM-DD", considera o fim do dia (filtro inclusivo). */
function fimDoDia(valorOriginal, data) {
  if (typeof valorOriginal === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valorOriginal)) {
    const fim = new Date(data);
    fim.setUTCHours(23, 59, 59, 999);
    return fim;
  }
  return data;
}

/** POST /api/eventos — qualquer usuário logado cria eventos e vira o organizador */
exports.criar = async (req, res) => {
  const dados = { ...req.body, organizador: req.usuario._id };
  if (dados.palestrantes) dados.palestrantes = await validarPalestrantes(dados.palestrantes, ehAdmin(req.usuario) ? null : req.usuario._id);

  const evento = await Evento.create(dados);
  await evento.populate(POPULATE_PALESTRANTES);
  res.status(201).json(comVagas(evento, 0));
};

/** GET /api/eventos — Regras 8 e 9: filtros, busca, paginação e ordenação */
exports.listar = async (req, res) => {
  const { categoria, status, local, busca, dataInicio, dataFim, meus, ...opcoes } = req.validated.query;

  const filtro = {};
  // meus=true: só os eventos que o usuário logado organiza (painel do organizador)
  if (meus) {
    if (!req.usuario) throw new AppError(401, 'Autenticação necessária. Faça login para continuar.');
    filtro.organizador = req.usuario._id;
  }
  if (categoria) filtro.categoria = categoria;
  if (status) filtro.status = status;
  if (local) filtro.local = contem(local);
  if (busca) filtro.titulo = contem(busca);
  if (dataInicio || dataFim) {
    filtro.data = {};
    if (dataInicio) filtro.data.$gte = dataInicio;
    if (dataFim) filtro.data.$lte = fimDoDia(req.query.dataFim, dataFim);
  }

  const resultado = await paginar(Evento, filtro, { ...opcoes, sort: opcoes.sort || 'data' }, POPULATE_PALESTRANTES);

  // Vagas ocupadas de todos os eventos da página em uma única consulta
  const ocupadasPorEvento = await contarConfirmadasPorEvento(resultado.dados.map((e) => e._id));
  resultado.dados = resultado.dados.map((e) => comVagas(e, ocupadasPorEvento.get(String(e._id)) || 0));

  res.json(resultado);
};

/** GET /api/eventos/:id */
exports.buscarPorId = async (req, res) => {
  const evento = await buscarOuFalhar(req.params.id);
  await evento.populate(POPULATE_PALESTRANTES);
  res.json(comVagas(evento, await contarConfirmadas(evento._id)));
};

/** Mapa eventoId -> inscrições confirmadas */
async function contarConfirmadasPorEvento(ids) {
  if (!ids.length) return new Map();
  const grupos = await Inscricao.aggregate([
    { $match: { evento: { $in: ids }, status: 'confirmada' } },
    { $group: { _id: '$evento', total: { $sum: 1 } } },
  ]);
  return new Map(grupos.map((g) => [String(g._id), g.total]));
}

/** Acrescenta vagasOcupadas e vagasDisponiveis ao evento (somente na resposta) */
function comVagas(evento, ocupadas) {
  return {
    ...evento.toObject(),
    vagasOcupadas: ocupadas,
    vagasDisponiveis: Math.max(evento.vagas - ocupadas, 0),
  };
}

/** PUT /api/eventos/:id */
exports.atualizar = async (req, res) => {
  const evento = await buscarOuFalhar(req.params.id);
  garantirDono(req.usuario, evento, 'Apenas o organizador deste evento pode editá-lo');
  const dados = { ...req.body };

  if (dados.palestrantes) dados.palestrantes = await validarPalestrantes(dados.palestrantes, ehAdmin(req.usuario) ? null : evento.organizador);

  // Não permite reduzir as vagas abaixo das inscrições já confirmadas
  if (dados.vagas !== undefined) {
    const ocupadas = await contarConfirmadas(evento._id);
    if (dados.vagas < ocupadas) {
      throw new AppError(
        409,
        `Não é possível reduzir as vagas para ${dados.vagas}: o evento já possui ${ocupadas} inscrição(ões) confirmada(s)`
      );
    }
  }

  evento.set(dados);
  await evento.save();
  await evento.populate(POPULATE_PALESTRANTES);
  res.json(comVagas(evento, await contarConfirmadas(evento._id)));
};

/**
 * DELETE /api/eventos/:id
 * Regra 10: bloqueia se houver inscrições confirmadas. As canceladas são
 * removidas junto com o evento.
 */
exports.remover = async (req, res) => {
  const evento = await buscarOuFalhar(req.params.id);
  garantirDono(req.usuario, evento, 'Apenas o organizador deste evento pode excluí-lo');

  const ativas = await contarConfirmadas(evento._id);
  if (ativas > 0) {
    throw new AppError(
      409,
      `Não é possível excluir o evento: ele possui ${ativas} inscrição(ões) confirmada(s). Cancele as inscrições ou altere o status do evento para "cancelado".`
    );
  }

  await Inscricao.deleteMany({ evento: evento._id });
  await evento.deleteOne();
  res.status(204).send();
};

/** GET /api/eventos/:id/inscritos — Regra 4 */
exports.listarInscritos = async (req, res) => {
  const evento = await buscarOuFalhar(req.params.id);
  garantirDono(req.usuario, evento, 'Apenas o organizador deste evento pode ver os inscritos');
  const { status } = req.validated.query;

  const filtro = { evento: evento._id };
  if (status !== 'todas') filtro.status = status;

  const inscricoes = await Inscricao.find(filtro)
    .populate({ path: 'participante', select: 'nome email curso telefone' })
    .sort('dataInscricao')
    .lean();

  res.json({
    evento: { _id: evento._id, titulo: evento.titulo, data: evento.data, status: evento.status },
    total: inscricoes.length,
    inscritos: inscricoes.map((i) => ({
      inscricaoId: i._id,
      status: i.status,
      presenca: i.presenca,
      dataPresenca: i.dataPresenca,
      dataInscricao: i.dataInscricao,
      participante: i.participante,
    })),
  });
};

/** GET /api/eventos/:id/vagas — Regra 7 */
exports.vagas = async (req, res) => {
  const evento = await buscarOuFalhar(req.params.id);
  res.json({
    evento: { _id: evento._id, titulo: evento.titulo, status: evento.status },
    ...(await resumoVagas(evento)),
  });
};
