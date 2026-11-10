const mongoose = require('mongoose');

const palestranteSchema = new mongoose.Schema(
  {
    nome: { type: String, required: [true, 'O nome é obrigatório'], trim: true },
    email: {
      type: String,
      required: [true, 'O e-mail é obrigatório'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    bio: { type: String, trim: true },
    area: { type: String, trim: true },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Palestrante', palestranteSchema, 'palestrantes');
