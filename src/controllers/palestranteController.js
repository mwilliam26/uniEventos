const Palestrante = require('../models/Palestrante');
const Evento = require('../models/Evento');
const AppError = require('../utils/AppError');
const { paginar, contem } = require('../utils/paginacao');

async function buscarOuFalhar(id) {
  const palestrante = await Palestrante.findById(id);
  if (!palestrante) throw new AppError(404, 'Palestrante não encontrado');
  return palestrante;
}

/** POST /api/palestrantes */
exports.criar = async (req, res) => {
  const palestrante = await Palestrante.create(req.body);
  res.status(201).json(palestrante);
};

/** GET /api/palestrantes */
exports.listar = async (req, res) => {
  const { nome, area, ...opcoes } = req.validated.query;
  const filtro = {};
  if (nome) filtro.nome = contem(nome);
  if (area) filtro.area = contem(area);

  res.json(await paginar(Palestrante, filtro, opcoes));
};

/** GET /api/palestrantes/:id */
exports.buscarPorId = async (req, res) => {
  res.json(await buscarOuFalhar(req.params.id));
};

/** PUT /api/palestrantes/:id */
exports.atualizar = async (req, res) => {
  const palestrante = await Palestrante.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!palestrante) throw new AppError(404, 'Palestrante não encontrado');
  res.json(palestrante);
};

/** DELETE /api/palestrantes/:id — Regra 10: bloqueia se vinculado a eventos */
exports.remover = async (req, res) => {
  const palestrante = await buscarOuFalhar(req.params.id);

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
