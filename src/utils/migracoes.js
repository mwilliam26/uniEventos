const Inscricao = require('../models/Inscricao');
const Evento = require('../models/Evento');
const Palestrante = require('../models/Palestrante');
const Usuario = require('../models/Usuario');

/**
 * Ajusta dados criados por versões anteriores do projeto.
 * Roda ao iniciar a API (local e Vercel) e no seed; é seguro rodar várias vezes.
 */
async function executarMigracoes() {
  const log = [];

  // 1) Código de QR code para inscrições antigas
  const codigos = await Inscricao.garantirCodigos();
  if (codigos) log.push(`${codigos} inscrição(ões) receberam código de QR code`);

  // 2) E-mail de palestrante deixou de ser único no sistema todo (agora é por organizador)
  try {
    await Palestrante.collection.dropIndex('email_1');
    log.push('índice antigo de e-mail único de palestrantes removido');
  } catch {
    /* índice já não existe */
  }

  // 3) Eventos e palestrantes sem dono passam para o primeiro administrador
  const semOrganizador = { organizador: { $exists: false } };
  const semCriador = { criadoPor: { $exists: false } };
  const [eventos, palestrantes] = await Promise.all([Evento.countDocuments(semOrganizador), Palestrante.countDocuments(semCriador)]);
  if (eventos || palestrantes) {
    const admin = await Usuario.findOne({ papel: 'admin' }).sort('createdAt');
    if (admin) {
      await Evento.updateMany(semOrganizador, { $set: { organizador: admin._id } });
      await Palestrante.updateMany(semCriador, { $set: { criadoPor: admin._id } });
      log.push(`${eventos} evento(s) e ${palestrantes} palestrante(s) atribuídos a ${admin.email}`);
    }
  }

  log.forEach((l) => console.log(`🔧 Migração: ${l}`));
}

module.exports = { executarMigracoes };
