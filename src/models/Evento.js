const mongoose = require('mongoose');

const CATEGORIAS = ['palestra', 'minicurso', 'workshop', 'semana_tecnologia', 'outro'];
const STATUS_EVENTO = ['aberto', 'encerrado', 'cancelado'];

const eventoSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: [true, 'O título é obrigatório'], trim: true },
    descricao: { type: String, trim: true },
    data: { type: Date, required: [true, 'A data é obrigatória'] },
    local: { type: String, trim: true },
    vagas: {
      type: Number,
      required: [true, 'O número de vagas é obrigatório'],
      min: [1, 'O evento deve ter no mínimo 1 vaga'],
    },
    categoria: { type: String, enum: CATEGORIAS, default: 'outro' },
    status: { type: String, enum: STATUS_EVENTO, default: 'aberto' },
    palestrantes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Palestrante' }],
    // Dono do evento: só ele (ou o super admin) edita, exclui, vê inscritos e faz check-in
    organizador: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: [true, 'O organizador é obrigatório'] },
  },
  { timestamps: true, versionKey: false }
);

// Índices para os filtros mais comuns
eventoSchema.index({ data: 1 });
eventoSchema.index({ categoria: 1, status: 1 });
eventoSchema.index({ organizador: 1 });

module.exports = mongoose.model('Evento', eventoSchema, 'eventos');
module.exports.CATEGORIAS = CATEGORIAS;
module.exports.STATUS_EVENTO = STATUS_EVENTO;
