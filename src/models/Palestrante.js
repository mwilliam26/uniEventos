const mongoose = require('mongoose');

const palestranteSchema = new mongoose.Schema(
  {
    nome: { type: String, required: [true, 'O nome é obrigatório'], trim: true },
    email: {
      type: String,
      required: [true, 'O e-mail é obrigatório'],
      trim: true,
      lowercase: true,
    },
    bio: { type: String, trim: true },
    area: { type: String, trim: true },
    // Cada organizador mantém a própria lista de palestrantes
    criadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  },
  { timestamps: true, versionKey: false }
);

// E-mail único por organizador (organizadores diferentes podem cadastrar a mesma pessoa)
palestranteSchema.index({ criadoPor: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Palestrante', palestranteSchema, 'palestrantes');
