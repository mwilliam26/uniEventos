const dns = require('dns');
const mongoose = require('mongoose');
const { ativarLogBanco } = require('./logBanco');

// DNS públicos usados como alternativa quando o DNS local recusa consultas SRV
const DNS_PUBLICOS = ['8.8.8.8', '1.1.1.1'];

/**
 * Conecta ao MongoDB usando a variável MONGO_URI (local ou Atlas).
 *
 * Strings "mongodb+srv://" (Atlas) dependem de uma consulta DNS do tipo SRV.
 * Alguns DNS locais (VPN, antivírus, bloqueadores, roteadores) recusam essa
 * consulta e o Node falha com "querySrv ECONNREFUSED". Nesse caso a conexão é
 * refeita usando DNS públicos (ou os definidos em DNS_SERVERS no .env).
 */
async function conectarBanco() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('Variável MONGO_URI não definida. Configure o arquivo .env (veja .env.example).');
  }

  mongoose.set('strictQuery', true);
  ativarLogBanco(); // LOG_DB=true: mostra os comandos enviados ao MongoDB
  const opcoes = { serverSelectionTimeoutMS: 10000 };

  if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()));
  }

  try {
    await mongoose.connect(uri, opcoes);
  } catch (err) {
    const falhaSrv = /querySrv|ENOTFOUND|ECONNREFUSED|ETIMEOUT/.test(String(err.message)) && uri.startsWith('mongodb+srv://');
    if (!falhaSrv || process.env.DNS_SERVERS) throw err;

    console.warn(`⚠️  DNS local não resolveu o endereço do Atlas (${err.code || err.message}). Tentando com DNS públicos...`);
    dns.setServers(DNS_PUBLICOS);
    await mongoose.connect(uri, opcoes);
  }

  console.log(`✅ MongoDB conectado: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

async function desconectarBanco() {
  await mongoose.disconnect();
}

module.exports = { conectarBanco, desconectarBanco };
