const Palestrante = require('../models/Palestrante');
const Evento = require('../models/Evento');
const AppError = require('../utils/AppError');
const { paginar, contem } = require('../utils/paginacao');
const { filtroPalestrantesDo } = require('../utils/permissoes');

/**
 * Cada organizador mantém a própria lista de palestrantes.
 * Palestrante de outro organizador responde 404 (não revela que existe).
 */
async function buscarOuFalhar(req) {
  const palestrante = await Palestrante.findOne({ _id: req.params.id, ...filtroPalestrantesDo(req.usuario) });
  if (!palestrante) throw new AppError(404, 'Palestrante não encontrado');
  return palestrante;
}

/** POST /api/palestrantes */
exports.criar = async (req, res) => {
  const palestrante = await Palestrante.create({ ...req.body, criadoPor: req.usuario._id });
  res.status(201).json(palestrante);
};

/** GET /api/palestrantes — somente os palestrantes do organizador logado */
exports.listar = async (req, res) => {
  const { nome, area, ...opcoes } = req.validated.query;
  const filtro = { ...filtroPalestrantesDo(req.usuario) };
  if (nome) filtro.nome = contem(nome);
  if (area) filtro.area = contem(area);

  res.json(await paginar(Palestrante, filtro, opcoes));
};

/** GET /api/palestrantes/:id */
exports.buscarPorId = async (req, res) => {
  res.json(await buscarOuFalhar(req));
};

/** PUT /api/palestrantes/:id */
exports.atualizar = async (req, res) => {
  const palestrante = await buscarOuFalhar(req);
  palestrante.set(req.body);
  await palestrante.save();
  res.json(palestrante);
};

/** DELETE /api/palestrantes/:id — Regra 10: bloqueia se vinculado a eventos */
exports.remover = async (req, res) => {
  const palestrante = await buscarOuFalhar(req);

  const eventos = await Evento.find({ palestrantes: palestrante._id }).select('titulo status').lean();
  if (eventos.length > 0) {
    throw new AppError(
      409,
      `Não é possível excluir o palestrante: ele está vinculado a ${eventos.length} evento(s). Remova-o dos eventos antes de excluir.`,
      eventos.map((e) => ({ campo: 'evento', mensagem: `${e.titulo} (${e.status})`, id: e._id }))
    );
  }

  await palestrante.deleteOne();
  res.status(204).send();
};
