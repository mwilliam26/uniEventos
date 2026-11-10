const mongoose = require('mongoose');
const { gerarCodigo } = require('../utils/codigoInscricao');

const STATUS_INSCRICAO = ['confirmada', 'cancelada'];

const inscricaoSchema = new mongoose.Schema(
  {
    participante: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Participante',
      required: [true, 'O participante é obrigatório'],
    },
    evento: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evento',
      required: [true, 'O evento é obrigatório'],
    },
    status: { type: String, enum: STATUS_INSCRICAO, default: 'confirmada' },
    presenca: { type: Boolean, default: false },
    // Momento em que a presença foi registrada (check-in pelo QR code ou manual)
    dataPresenca: { type: Date, default: null },
    dataInscricao: { type: Date, default: Date.now },
    // Código único exibido no QR code da inscrição
    codigo: { type: String, unique: true, sparse: true },
  },
  { timestamps: true, versionKey: false }
);

// Gera o código na criação (não usa "default" para não criar um código
// diferente a cada leitura de documentos antigos que ainda não têm código)
inscricaoSchema.pre('validate', function () {
  if (!this.codigo) this.codigo = gerarCodigo();
});

// Regra 2: um participante só pode ter uma inscrição por evento
inscricaoSchema.index({ participante: 1, evento: 1 }, { unique: true });
// Acelera a contagem de vagas ocupadas
inscricaoSchema.index({ evento: 1, status: 1 });

const Inscricao = mongoose.model('Inscricao', inscricaoSchema, 'inscricoes');

/**
 * Migração: gera código para inscrições criadas antes do QR code existir.
 * Executada ao iniciar a API e no seed. Retorna quantas foram atualizadas.
 */
Inscricao.garantirCodigos = async function () {
  const semCodigo = await Inscricao.find({ $or: [{ codigo: { $exists: false } }, { codigo: null }] }).select('_id').lean();
  for (const { _id } of semCodigo) {
    await Inscricao.updateOne({ _id, codigo: null }, { $set: { codigo: gerarCodigo() } });
  }
  return semCodigo.length;
};

module.exports = Inscricao;
module.exports.STATUS_INSCRICAO = STATUS_INSCRICAO;
