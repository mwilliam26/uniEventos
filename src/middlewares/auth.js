const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const AppError = require('../utils/AppError');
const { JWT_SECRET } = require('../config/auth');

/**
 * Exige o cabeçalho "Authorization: Bearer <token>".
 * Disponibiliza o usuário logado em req.usuario.
 */
async function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new AppError(401, 'Autenticação necessária. Faça login para continuar.'));
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    const mensagem = err.name === 'TokenExpiredError' ? 'Sessão expirada. Faça login novamente.' : 'Token inválido. Faça login novamente.';
    return next(new AppError(401, mensagem));
  }

  // Busca o usuário a cada requisição: conta removida perde o acesso na hora
  const usuario = await Usuario.findById(payload.sub);
  if (!usuario) return next(new AppError(401, 'Usuário não encontrado. Faça login novamente.'));

  req.usuario = usuario;
  next();
}

/** Como autenticar, mas segue sem usuário quando não há token (rotas públicas com extras para logados). */
async function autenticarOpcional(req, res, next) {
  if (!req.headers.authorization) return next();
  return autenticar(req, res, next);
}

/** Permite o acesso apenas aos papéis informados (usar depois de autenticar). */
const autorizar =
  (...papeis) =>
  (req, res, next) => {
    if (!req.usuario || !papeis.includes(req.usuario.papel)) {
      return next(new AppError(403, 'Você não tem permissão para acessar este recurso'));
    }
    next();
  };

/** Atalho: autenticado + administrador */
const somenteAdmin = [autenticar, autorizar('admin')];

module.exports = { autenticar, autenticarOpcional, autorizar, somenteAdmin };
