const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const Participante = require('../models/Participante');
const Evento = require('../models/Evento');
const AppError = require('../utils/AppError');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/auth');

function gerarToken(usuario) {
  return jwt.sign({ sub: String(usuario._id), papel: usuario.papel }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/** Dados públicos do usuário (com o participante vinculado, se houver) */
async function perfilPublico(usuario) {
  await usuario.populate({ path: 'participante', select: 'nome email curso telefone' });
  return {
    _id: usuario._id,
    nome: usuario.nome,
    email: usuario.email,
    papel: usuario.papel,
    participante: usuario.participante || null,
    // Usado pelo site para mostrar "Meus eventos" a quem já organiza algum
    eventosOrganizados: await Evento.countDocuments({ organizador: usuario._id }),
  };
}

/** POST /api/auth/login */
exports.login = async (req, res) => {
  const { email, senha } = req.body;
  const usuario = await Usuario.findOne({ email }).select('+senha');

  // Mesma mensagem para e-mail inexistente e senha errada (não revela quais e-mails existem)
  if (!usuario || !(await usuario.conferirSenha(senha))) {
    throw new AppError(401, 'E-mail ou senha inválidos');
  }

  res.json({ token: gerarToken(usuario), usuario: await perfilPublico(usuario) });
};

/**
 * POST /api/auth/registro — cadastro público de participante.
 * Se o e-mail já existir como Participante (cadastrado pelo admin) sem conta,
 * a conta nova é vinculada a ele e herda suas inscrições.
 */
exports.registro = async (req, res) => {
  const { nome, email, senha, curso, telefone } = req.body;

  if (await Usuario.exists({ email })) {
    throw new AppError(409, 'Já existe uma conta com este e-mail. Faça login.');
  }

  let participante = await Participante.findOne({ email });
  const criouParticipante = !participante;
  if (participante) {
    if (await Usuario.exists({ participante: participante._id })) {
      throw new AppError(409, 'Já existe uma conta para este participante. Faça login.');
    }
  } else {
    participante = await Participante.create({ nome, email, curso, telefone });
  }

  let usuario;
  try {
    usuario = await Usuario.create({ nome, email, senha, papel: 'participante', participante: participante._id });
  } catch (err) {
    // Desfaz o participante criado agora se a conta não puder ser criada
    if (criouParticipante) await Participante.deleteOne({ _id: participante._id });
    throw err;
  }

  res.status(201).json({ token: gerarToken(usuario), usuario: await perfilPublico(usuario) });
};

/** GET /api/auth/me */
exports.me = async (req, res) => {
  res.json({ usuario: await perfilPublico(req.usuario) });
};
