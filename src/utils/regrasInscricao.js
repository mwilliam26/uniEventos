const Inscricao = require('../models/Inscricao');
const Participante = require('../models/Participante');
const Evento = require('../models/Evento');
const AppError = require('./AppError');

/** Quantidade de inscrições confirmadas (vagas ocupadas) de um evento. */
function contarConfirmadas(eventoId) {
  return Inscricao.countDocuments({ evento: eventoId, status: 'confirmada' });
}

/** Resumo de vagas de um evento. */
async function resumoVagas(evento) {
  const ocupadas = await contarConfirmadas(evento._id);
  return {
    totalVagas: evento.vagas,
    ocupadas,
    disponiveis: Math.max(evento.vagas - ocupadas, 0),
  };
}

/** Regra 3: só aceita inscrição em evento aberto e com data futura. */
function garantirEventoAceitaInscricao(evento) {
  if (evento.status === 'cancelado') {
    throw new AppError(409, `Não é possível se inscrever: o evento "${evento.titulo}" foi cancelado`);
  }
  if (evento.status === 'encerrado') {
    throw new AppError(409, `Não é possível se inscrever: o evento "${evento.titulo}" está encerrado`);
  }
  if (evento.data.getTime() < Date.now()) {
    throw new AppError(409, `Não é possível se inscrever: a data do evento "${evento.titulo}" já passou`);
  }
}

/** Regra 1: bloqueia quando todas as vagas (inscrições confirmadas) foram ocupadas. */
async function garantirVagaDisponivel(evento) {
  const ocupadas = await contarConfirmadas(evento._id);
  if (ocupadas >= evento.vagas) {
    throw new AppError(
      409,
      `Vagas esgotadas: o evento "${evento.titulo}" já possui ${ocupadas} de ${evento.vagas} vagas ocupadas`
    );
  }
}

/**
 * Verificação pós-gravação contra condição de corrida: se duas inscrições
 * simultâneas ultrapassarem o limite, a recém-gravada é desfeita.
 * @param {Function} desfazer função que reverte a gravação
 */
async function confirmarSemExcesso(evento, desfazer) {
  const ocupadas = await contarConfirmadas(evento._id);
  if (ocupadas > evento.vagas) {
    await desfazer();
    throw new AppError(409, `Vagas esgotadas: o evento "${evento.titulo}" atingiu o limite de ${evento.vagas} vagas`);
  }
}

/**
 * Inscreve um participante em um evento aplicando as regras 1, 2 e 3
 * (vagas, duplicidade e situação do evento). Usada pelo admin e pela área do participante.
 * Se já existir uma inscrição CANCELADA do mesmo participante no evento,
 * ela é reativada (o índice único impede um segundo documento).
 * @returns {Promise<import('mongoose').Document>} a inscrição confirmada
 */
async function realizarInscricao(participanteId, eventoId) {
  const [participante, evento] = await Promise.all([Participante.findById(participanteId), Evento.findById(eventoId)]);
  if (!participante) throw new AppError(404, 'Participante não encontrado');
  if (!evento) throw new AppError(404, 'Evento não encontrado');

  garantirEventoAceitaInscricao(evento);

  const existente = await Inscricao.findOne({ participante: participanteId, evento: eventoId });
  if (existente && existente.status === 'confirmada') {
    throw new AppError(409, `O participante "${participante.nome}" já está inscrito no evento "${evento.titulo}"`);
  }

  await garantirVagaDisponivel(evento);

  let inscricao;
  let desfazer;
  if (existente) {
    existente.set({ status: 'confirmada', presenca: false, dataPresenca: null, dataInscricao: new Date() });
    inscricao = await existente.save();
    desfazer = () => Inscricao.updateOne({ _id: inscricao._id }, { status: 'cancelada' });
  } else {
    inscricao = await Inscricao.create({ participante: participanteId, evento: eventoId });
    desfazer = () => Inscricao.deleteOne({ _id: inscricao._id });
  }

  await confirmarSemExcesso(evento, desfazer);
  return inscricao;
}

module.exports = {
  realizarInscricao,
  contarConfirmadas,
  resumoVagas,
  garantirEventoAceitaInscricao,
  garantirVagaDisponivel,
  confirmarSemExcesso,
};
