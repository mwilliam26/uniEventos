const Evento = require('../models/Evento');
const Participante = require('../models/Participante');
const Palestrante = require('../models/Palestrante');
const Inscricao = require('../models/Inscricao');
const { ehAdmin } = require('../utils/permissoes');

/**
 * GET /api/relatorios/resumo — Regra 11 (aggregate)
 * - totais gerais
 * - total de eventos por categoria
 * - eventos mais concorridos (inscrições confirmadas / vagas)
 * - taxa de presença por evento
 *
 * O organizador vê apenas os números dos próprios eventos; o admin vê tudo.
 */
exports.resumo = async (req, res) => {
  const { limite } = req.validated.query;
  const admin = ehAdmin(req.usuario);

  // Escopo: eventos do organizador logado (admin: todos)
  const filtroEventos = admin ? {} : { organizador: req.usuario._id };
  const idsEventos = admin ? null : await Evento.find(filtroEventos).distinct('_id');
  const filtroInscricoes = admin ? {} : { evento: { $in: idsEventos } };
  const matchEventos = { $match: filtroEventos };

  // Lookup reaproveitado: estatísticas das inscrições de cada evento
  const lookupInscricoes = {
    $lookup: {
      from: 'inscricoes',
      let: { eventoId: '$_id' },
      pipeline: [
        { $match: { $expr: { $and: [{ $eq: ['$evento', '$$eventoId'] }, { $eq: ['$status', 'confirmada'] }] } } },
        {
          $group: {
            _id: null,
            confirmadas: { $sum: 1 },
            presentes: { $sum: { $cond: ['$presenca', 1, 0] } },
          },
        },
      ],
      as: 'stats',
    },
  };
  const extrairStats = {
    $addFields: {
      confirmadas: { $ifNull: [{ $first: '$stats.confirmadas' }, 0] },
      presentes: { $ifNull: [{ $first: '$stats.presentes' }, 0] },
    },
  };

  const [porCategoria, maisConcorridos, taxaPresenca, totalEventos, totalParticipantes, totalPalestrantes, inscricoesPorStatus] =
    await Promise.all([
      Evento.aggregate([
        matchEventos,
        { $group: { _id: '$categoria', total: { $sum: 1 } } },
        { $project: { _id: 0, categoria: '$_id', total: 1 } },
        { $sort: { total: -1, categoria: 1 } },
      ]),

      Evento.aggregate([
        matchEventos,
        lookupInscricoes,
        extrairStats,
        {
          $project: {
            _id: 0,
            eventoId: '$_id',
            titulo: 1,
            data: 1,
            status: 1,
            vagas: 1,
            inscritos: '$confirmadas',
            disponiveis: { $max: [{ $subtract: ['$vagas', '$confirmadas'] }, 0] },
            ocupacaoPercentual: { $round: [{ $multiply: [{ $divide: ['$confirmadas', '$vagas'] }, 100] }, 2] },
          },
        },
        { $sort: { ocupacaoPercentual: -1, inscritos: -1 } },
        { $limit: limite },
      ]),

      Evento.aggregate([
        matchEventos,
        lookupInscricoes,
        extrairStats,
        { $match: { confirmadas: { $gt: 0 } } },
        {
          $project: {
            _id: 0,
            eventoId: '$_id',
            titulo: 1,
            data: 1,
            status: 1,
            inscritos: '$confirmadas',
            presentes: 1,
            ausentes: { $subtract: ['$confirmadas', '$presentes'] },
            taxaPresencaPercentual: { $round: [{ $multiply: [{ $divide: ['$presentes', '$confirmadas'] }, 100] }, 2] },
          },
        },
        { $sort: { taxaPresencaPercentual: -1, inscritos: -1 } },
      ]),

      Evento.countDocuments(filtroEventos),
      // Participantes: total do sistema (admin) ou pessoas inscritas nos meus eventos
      admin
        ? Participante.countDocuments()
        : Inscricao.distinct('participante', { ...filtroInscricoes, status: 'confirmada' }).then((ids) => ids.length),
      Palestrante.countDocuments(admin ? {} : { criadoPor: req.usuario._id }),
      Inscricao.aggregate([{ $match: filtroInscricoes }, { $group: { _id: '$status', total: { $sum: 1 } } }]),
    ]);

  const inscricoes = { confirmadas: 0, canceladas: 0 };
  for (const s of inscricoesPorStatus) {
    if (s._id === 'confirmada') inscricoes.confirmadas = s.total;
    if (s._id === 'cancelada') inscricoes.canceladas = s.total;
  }

  res.json({
    geradoEm: new Date(),
    totais: {
      eventos: totalEventos,
      participantes: totalParticipantes,
      palestrantes: totalPalestrantes,
      inscricoes,
    },
    eventosPorCategoria: porCategoria,
    eventosMaisConcorridos: maisConcorridos,
    taxaPresencaPorEvento: taxaPresenca,
  });
};
