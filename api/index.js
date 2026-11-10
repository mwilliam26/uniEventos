/**
 * Entrada da API na Vercel (função serverless).
 *
 * A Vercel não mantém um servidor rodando: cada requisição chama esta função.
 * A conexão com o MongoDB é aberta na primeira chamada e reaproveitada nas
 * seguintes enquanto a instância estiver "quente".
 *
 * Localmente continue usando "npm run dev" (src/server.js).
 */
require('dotenv').config();

const mongoose = require('mongoose');
const app = require('../src/app');
const { conectarBanco } = require('../src/config/database');
const Inscricao = require('../src/models/Inscricao');

let preparando = null;

async function prepararBanco() {
  if (mongoose.connection.readyState === 1) return;
  if (!preparando) {
    preparando = conectarBanco()
      .then(() => Inscricao.garantirCodigos()) // migração dos códigos de QR code
      .catch((err) => {
        preparando = null; // permite nova tentativa na próxima requisição
        throw err;
      });
  }
  await preparando;
}

module.exports = async (req, res) => {
  try {
    await prepararBanco();
  } catch (err) {
    console.error('❌ Falha ao conectar ao MongoDB:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(
      JSON.stringify({
        sucesso: false,
        erro: { status: 503, mensagem: 'Banco de dados indisponível no momento. Tente novamente em instantes.' },
      })
    );
  }
  return app(req, res);
};
