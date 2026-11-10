const Inscricao = require('../models/Inscricao');
const Evento = require('../models/Evento');
const AppError = require('../utils/AppError');
const { paginar } = require('../utils/paginacao');
const {
  resumoVagas,
  garantirEventoAceitaInscricao,
  garantirVagaDisponivel,
  confirmarSemExcesso,
  realizarInscricao,
} = require('../utils/regrasInscricao');

const POPULATE = [
  { path: 'participante', select: 'nome email curso' },
  { path: 'evento', select: 'titulo data local status vagas' },
];

/** Marca/desmarca presença guardando quando ela foi registrada */
function definirPresenca(inscricao, valor) {
  if (valor && !inscricao.presenca) inscricao.dataPresenca = new Date();
  if (!valor) inscricao.dataPresenca = null;
  inscricao.presenca = valor;
}

async function buscarOuFalhar(id) {
  const inscricao = await Inscricao.findById(id);
  if (!inscricao) throw new AppError(404, 'Inscrição não encontrada');
  return inscricao;
}

/**
 * POST /api/inscricoes
 * Regras 1, 2 e 3: vagas, duplicidade e situação do evento.
 * Se já existir uma inscrição CANCELADA do mesmo participante no evento,
 * ela é reativada (o índice único impede um segundo documento).
 */
exports.criar = async (req, res) => {
  const inscricao = await realizarInscricao(req.body.participante, req.body.evento);
  await inscricao.populate(POPULATE);
  res.status(201).json(inscricao);
};

/** GET /api/inscricoes */
exports.listar = async (req, res) => {
  const { evento, participante, status, presenca, ...opcoes } = req.validated.query;
  const filtro = {};
  if (evento) filtro.evento = evento;
  if (participante) filtro.participante = participante;
  if (status) filtro.status = status;
  if (presenca !== undefined) filtro.presenca = presenca;

  res.json(await paginar(Inscricao, filtro, { ...opcoes, sort: opcoes.sort || '-dataInscricao' }, POPULATE));
};

/** GET /api/inscricoes/:id */
exports.buscarPorId = async (req, res) => {
  const inscricao = await buscarOuFalhar(req.params.id);
  await inscricao.populate(POPULATE);
  res.json(inscricao);
};

/**
 * PUT /api/inscricoes/:id — atualiza status e/ou presença.
 * Reconfirmar uma inscrição cancelada passa pelas mesmas regras da criação.
 */
exports.atualizar = async (req, res) => {
  const inscricao = await buscarOuFalhar(req.params.id);
  const { status, presenca } = req.body;
  const statusFinal = status ?? inscricao.status;

  const reconfirmando = inscricao.status === 'cancelada' && statusFinal === 'confirmada';
  const evento = await Evento.findById(inscricao.evento);

  if (reconfirmando) {
    if (!evento) throw new AppError(404, 'Evento da inscrição não encontrado');
    garantirEventoAceitaInscricao(evento);
    await garantirVagaDisponivel(evento);
  }

  if (presenca === true && statusFinal === 'cancelada') {
    throw new AppError(409, 'Não é possível registrar presença em uma inscrição cancelada');
  }

  inscricao.status = statusFinal;
  if (presenca !== undefined) definirPresenca(inscricao, presenca);
  if (statusFinal === 'cancelada') definirPresenca(inscricao, false);
  if (reconfirmando) inscricao.dataInscricao = new Date();
  await inscricao.save();

  if (reconfirmando) {
    await confirmarSemExcesso(evento, () => Inscricao.updateOne({ _id: inscricao._id }, { status: 'cancelada' }));
  }

  await inscricao.populate(POPULATE);
  res.json(inscricao);
};

/** DELETE /api/inscricoes/:id */
exports.remover = async (req, res) => {
  const inscricao = await buscarOuFalhar(req.params.id);
  await inscricao.deleteOne();
  res.status(204).send();
};

/** PATCH /api/inscricoes/:id/cancelar — Regra 5: cancela e libera a vaga */
exports.cancelar = async (req, res) => {
  const inscricao = await buscarOuFalhar(req.params.id);
  if (inscricao.status === 'cancelada') {
    throw new AppError(409, 'Esta inscrição já está cancelada');
  }

  inscricao.status = 'cancelada';
  definirPresenca(inscricao, false);
  await inscricao.save();

  const evento = await Evento.findById(inscricao.evento);
  await inscricao.populate(POPULATE);

  res.json({
    mensagem: 'Inscrição cancelada com sucesso. A vaga foi liberada.',
    inscricao,
    vagas: evento ? await resumoVagas(evento) : undefined,
  });
};

/** PATCH /api/inscricoes/:id/presenca — Regra 6: registra (ou desfaz) presença */
exports.registrarPresenca = async (req, res) => {
  const inscricao = await buscarOuFalhar(req.params.id);
  const { presenca } = req.body;

  if (inscricao.status === 'cancelada') {
    throw new AppError(409, 'Não é possível registrar presença em uma inscrição cancelada');
  }

  definirPresenca(inscricao, presenca);
  await inscricao.save();
  await inscricao.populate(POPULATE);

  res.json({
    mensagem: presenca ? 'Presença registrada com sucesso' : 'Presença removida com sucesso',
    inscricao,
  });
};

/* ------------------------------------------------------------------ */
/* Validação por QR code (check-in)                                    */
/* ------------------------------------------------------------------ */

const POPULATE_CHECKIN = [
  { path: 'participante', select: 'nome email curso' },
  { path: 'evento', select: 'titulo data local status' },
];

async function buscarPorCodigo(codigo) {
  const inscricao = await Inscricao.findOne({ codigo }).populate(POPULATE_CHECKIN);
  if (!inscricao) throw new AppError(404, 'QR code não encontrado: nenhuma inscrição com este código');
  return inscricao;
}

/** Situação da inscrição para o check-in (o que a tela deve mostrar) */
function situacaoCheckin(inscricao) {
  if (inscricao.status === 'cancelada') return { situacao: 'cancelada', mensagem: 'Inscrição cancelada: não pode ser validada' };
  if (inscricao.evento?.status === 'cancelado') return { situacao: 'evento_cancelado', mensagem: 'O evento desta inscrição foi cancelado' };
  if (inscricao.presenca) return { situacao: 'ja_validada', mensagem: 'Presença já registrada para esta inscrição' };
  return { situacao: 'pode_validar', mensagem: 'Inscrição válida: pronta para o check-in' };
}

/** GET /api/inscricoes/codigo/:codigo — consulta a inscrição lida no QR code (não altera nada) */
exports.consultarCodigo = async (req, res) => {
  const inscricao = await buscarPorCodigo(req.codigo);
  res.json({ ...situacaoCheckin(inscricao), inscricao });
};

/** POST /api/inscricoes/codigo/:codigo/validar — faz o check-in (registra a presença) */
exports.validarCodigo = async (req, res) => {
  const inscricao = await buscarPorCodigo(req.codigo);
  const { situacao, mensagem } = situacaoCheckin(inscricao);

  if (situacao !== 'pode_validar') {
    const quando = inscricao.dataPresenca ? ` em ${inscricao.dataPresenca.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}` : '';
    throw new AppError(409, situacao === 'ja_validada' ? `${mensagem}${quando}` : mensagem);
  }

  definirPresenca(inscricao, true);
  await inscricao.save();
  res.json({ mensagem: `Presença de ${inscricao.participante?.nome || 'participante'} registrada!`, situacao: 'validada', inscricao });
};
