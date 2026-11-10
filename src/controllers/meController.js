const Inscricao = require('../models/Inscricao');
const Participante = require('../models/Participante');
const Usuario = require('../models/Usuario');
const AppError = require('../utils/AppError');
const { paginar } = require('../utils/paginacao');
const { realizarInscricao } = require('../utils/regrasInscricao');

/**
 * Área do participante: rotas que agem sempre sobre o participante logado
 * (req.usuario.participante). Um participante nunca enxerga dados de outro.
 */

const POPULATE_EVENTO = { path: 'evento', select: 'titulo data local status vagas categoria' };

function participanteDo(req) {
  if (!req.usuario.participante) {
    throw new AppError(409, 'Sua conta não está vinculada a um participante');
  }
  return req.usuario.participante;
}

/** GET /api/me/inscricoes */
exports.listarInscricoes = async (req, res) => {
  const { status, ...opcoes } = req.validated.query;
  const filtro = { participante: participanteDo(req) };
  if (status) filtro.status = status;
  res.json(await paginar(Inscricao, filtro, { ...opcoes, sort: opcoes.sort || '-dataInscricao' }, POPULATE_EVENTO));
};

/** POST /api/me/inscricoes — o participante se inscreve em um evento (mesmas regras do admin) */
exports.inscrever = async (req, res) => {
  const inscricao = await realizarInscricao(participanteDo(req), req.body.evento);
  await inscricao.populate(POPULATE_EVENTO);
  res.status(201).json(inscricao);
};

/** PATCH /api/me/inscricoes/:id/cancelar — cancela apenas inscrições do próprio participante */
exports.cancelarInscricao = async (req, res) => {
  // Filtrar pelo participante faz uma inscrição de outra pessoa responder 404
  const inscricao = await Inscricao.findOne({ _id: req.params.id, participante: participanteDo(req) });
  if (!inscricao) throw new AppError(404, 'Inscrição não encontrada');
  if (inscricao.status === 'cancelada') throw new AppError(409, 'Esta inscrição já está cancelada');

  await inscricao.populate(POPULATE_EVENTO);
  if (inscricao.evento && inscricao.evento.data.getTime() < Date.now()) {
    throw new AppError(409, 'Não é possível cancelar a inscrição de um evento que já aconteceu');
  }

  inscricao.status = 'cancelada';
  inscricao.presenca = false;
  inscricao.dataPresenca = null;
  await inscricao.save();
  res.json({ mensagem: 'Inscrição cancelada com sucesso. A vaga foi liberada.', inscricao });
};

/** GET /api/me/perfil */
exports.perfil = async (req, res) => {
  const participante = await Participante.findById(participanteDo(req));
  if (!participante) throw new AppError(404, 'Participante não encontrado');
  res.json(participante);
};

/** PUT /api/me/perfil — nome, curso e telefone (o e-mail é o login e não muda aqui) */
exports.atualizarPerfil = async (req, res) => {
  const participante = await Participante.findByIdAndUpdate(participanteDo(req), req.body, { new: true, runValidators: true });
  if (!participante) throw new AppError(404, 'Participante não encontrado');
  if (req.body.nome) await Usuario.updateOne({ _id: req.usuario._id }, { nome: req.body.nome });
  res.json(participante);
};
