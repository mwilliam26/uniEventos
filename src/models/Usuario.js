const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PAPEIS = ['admin', 'participante'];

/**
 * Conta de acesso ao sistema.
 * - admin: acessa o painel administrativo (todas as rotas)
 * - participante: acessa a área do participante, ligada a um documento de Participante
 */
const usuarioSchema = new mongoose.Schema(
  {
    nome: { type: String, required: [true, 'O nome é obrigatório'], trim: true },
    email: {
      type: String,
      required: [true, 'O e-mail é obrigatório'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    // Nunca retornada nas consultas (select: false); guardada como hash bcrypt
    senha: { type: String, required: [true, 'A senha é obrigatória'], select: false },
    papel: { type: String, enum: PAPEIS, default: 'participante' },
    participante: { type: mongoose.Schema.Types.ObjectId, ref: 'Participante' },
  },
  { timestamps: true, versionKey: false }
);

// Gera o hash da senha sempre que ela for definida/alterada
usuarioSchema.pre('save', async function () {
  if (this.isModified('senha')) this.senha = await bcrypt.hash(this.senha, 10);
});

usuarioSchema.methods.conferirSenha = function (senha) {
  return bcrypt.compare(senha, this.senha);
};

// Remove a senha de qualquer resposta JSON
usuarioSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.senha;
    return ret;
  },
});

module.exports = mongoose.model('Usuario', usuarioSchema, 'usuarios');
module.exports.PAPEIS = PAPEIS;
