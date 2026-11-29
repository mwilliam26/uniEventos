const util = require('util');
const mongoose = require('mongoose');

/**
 * Log de demonstração (ligado com LOG_DB=true no .env):
 * mostra no terminal cada comando que a API envia ao MongoDB, logo abaixo
 * da requisição que o causou. Desligado por padrão para não poluir o terminal.
 */

const ativo = () => process.env.LOG_DB === 'true';

const VERDE = '\x1b[32m';
const CIANO = '\x1b[36m';
const CINZA = '\x1b[90m';
const RESET = '\x1b[0m';
const LIMITE = 260; // caracteres por linha de log

/** Esconde senhas (mesmo em hash) antes de imprimir */
function semSenhas(valor) {
  if (Array.isArray(valor)) return valor.map(semSenhas);
  if (valor && typeof valor === 'object' && valor.constructor === Object) {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, k === 'senha' && typeof v === 'string' && v.length > 2 ? '***' : semSenhas(v)]));
  }
  return valor;
}

function formatar(args) {
  const texto = args
    .filter((a) => a !== undefined && !(a && typeof a === 'object' && !Array.isArray(a) && Object.keys(a).length === 0))
    .map((a) => util.inspect(semSenhas(a), { depth: 4, breakLength: Infinity, compact: true, colors: false }))
    .join(', ');
  return texto.length > LIMITE ? `${texto.slice(0, LIMITE)}…` : texto;
}

/** Liga o log das operações do Mongoose (chamar antes de conectar) */
function ativarLogBanco() {
  if (!ativo()) return;
  mongoose.set('debug', (colecao, metodo, ...args) => {
    console.log(`  ${VERDE}🍃 MongoDB${RESET} ${CIANO}${colecao}.${metodo}${RESET}(${CINZA}${formatar(args)}${RESET})`);
  });
  console.log(`${VERDE}🍃 Log do banco ligado (LOG_DB=true): cada comando enviado ao MongoDB aparece aqui${RESET}`);
}

/** Middleware: marca no terminal a chegada de cada requisição (antes dos comandos no banco) */
function logInicioRequisicao(req, res, next) {
  if (ativo()) console.log(`\n${CIANO}➜ ${req.method} ${req.originalUrl}${RESET}`);
  next();
}

module.exports = { ativarLogBanco, logInicioRequisicao };
