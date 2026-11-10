const mongoose = require('mongoose');
const { ZodError } = require('zod');
const AppError = require('../utils/AppError');

/**
 * Middleware global de erros. Toda resposta de erro segue o formato:
 * { sucesso: false, erro: { status, mensagem, detalhes? } }
 */
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  let status = 500;
  let mensagem = 'Erro interno do servidor';
  let detalhes;

  if (err instanceof AppError) {
    status = err.statusCode;
    mensagem = err.message;
    detalhes = err.detalhes;
  } else if (err instanceof ZodError) {
    status = 400;
    mensagem = 'Dados inválidos';
    detalhes = err.issues.map((i) => ({ campo: i.path.join('.') || '(corpo)', mensagem: i.message }));
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    mensagem = 'Dados inválidos';
    detalhes = Object.values(err.errors).map((e) => ({ campo: e.path, mensagem: e.message }));
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    mensagem = `Valor inválido para o campo "${err.path}"`;
  } else if (err && err.code === 11000) {
    // Violação de índice único
    status = 409;
    // criadoPor faz parte do índice de palestrantes, mas não é um campo que o usuário digita
    const campos = Object.keys(err.keyValue || err.keyPattern || {}).filter((c) => c !== 'criadoPor');
    mensagem =
      campos.includes('participante') && campos.includes('evento')
        ? 'Este participante já está inscrito neste evento'
        : `Já existe um registro com o mesmo valor para: ${campos.join(', ')}`;
    detalhes = campos.map((c) => ({ campo: c, mensagem: 'Valor já cadastrado' }));
  } else if (err && err.type === 'entity.parse.failed') {
    status = 400;
    mensagem = 'JSON malformado no corpo da requisição';
  } else if (err && err.type === 'entity.too.large') {
    status = 413;
    mensagem = 'Corpo da requisição muito grande';
  }

  if (status === 500) console.error('❌ Erro não tratado:', err);

  const corpo = { sucesso: false, erro: { status, mensagem } };
  if (detalhes && detalhes.length) corpo.erro.detalhes = detalhes;
  if (status === 500 && process.env.NODE_ENV === 'development') corpo.erro.debug = err.message;

  res.status(status).json(corpo);
};
