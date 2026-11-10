const Participante = require('../models/Participante');
const Inscricao = require('../models/Inscricao');
const Usuario = require('../models/Usuario');
const AppError = require('../utils/AppError');
const { paginar, contem } = require('../utils/paginacao');

async function buscarOuFalhar(id) {
  const participante = await Participante.findById(id);
  if (!participante) throw new AppError(404, 'Participante não encontrado');
  return participante;
}

/** POST /api/participantes */
exports.criar = async (req, res) => {
  const participante = await Participante.create(req.body);
  res.status(201).json(participante);
};

/** GET /api/participantes */
exports.listar = async (req, res) => {
  const { nome, curso, ...opcoes } = req.validated.query;
  const filtro = {};
  if (nome) filtro.nome = contem(nome);
  if (curso) filtro.curso = contem(curso);

  res.json(await paginar(Participante, filtro, opcoes));
};

/** GET /api/participantes/:id */
exports.buscarPorId = async (req, res) => {
  res.json(await buscarOuFalhar(req.params.id));
};

/** PUT /api/participantes/:id */
exports.atualizar = async (req, res) => {
  // Se o participante tem conta de acesso, o e-mail de login acompanha a alteração
  const conta = await Usuario.findOne({ participante: req.params.id });
  if (conta && req.body.email && req.body.email !== conta.email) {
    if (await Usuario.exists({ email: req.body.email, _id: { $ne: conta._id } })) {
      throw new AppError(409, 'Já existe uma conta de acesso com este e-mail');
    }
  }

  const participante = await Participante.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!participante) throw new AppError(404, 'Participante não encontrado');

  if (conta) await Usuario.updateOne({ _id: conta._id }, { email: participante.email, nome: participante.nome });
  res.json(participante);
};

/**
 * DELETE /api/participantes/:id
 * Regra 10: bloqueia se houver inscrições confirmadas. Inscrições já
 * canceladas não são vínculos ativos e são removidas junto.
 */
exports.remover = async (req, res) => {
  const participante = await buscarOuFalhar(req.params.id);

  const ativas = await Inscricao.countDocuments({ participante: participante._id, status: 'confirmada' });
  if (ativas > 0) {
    throw new AppError(
      409,
      `Não é possível excluir o participante: ele possui ${ativas} inscrição(ões) confirmada(s). Cancele-as antes de excluir.`
    );
  }

  await Inscricao.deleteMany({ participante: participante._id });
  await Usuario.deleteMany({ participante: participante._id }); // remove também a conta de acesso
  await participante.deleteOne();
  res.status(204).send();
};
