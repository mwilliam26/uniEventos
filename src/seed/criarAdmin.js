/**
 * Cria (ou redefine a senha de) um administrador SEM apagar nenhum dado.
 * Útil em produção, onde não se deve rodar o seed.
 *
 *   npm run criar-admin
 *   npm run criar-admin -- email@dominio.com SenhaForte123
 *
 * Sem argumentos, usa ADMIN_EMAIL e ADMIN_SENHA do .env.
 */
require('dotenv').config();

const { conectarBanco, desconectarBanco } = require('../config/database');
const Usuario = require('../models/Usuario');

async function criarAdmin() {
  const [emailArg, senhaArg] = process.argv.slice(2);
  const email = (emailArg || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const senha = senhaArg || process.env.ADMIN_SENHA;

  if (!email || !senha) throw new Error('Informe e-mail e senha (argumentos ou ADMIN_EMAIL/ADMIN_SENHA no .env)');
  if (senha.length < 6) throw new Error('A senha deve ter no mínimo 6 caracteres');

  await conectarBanco();

  let usuario = await Usuario.findOne({ email });
  if (usuario && usuario.papel !== 'admin') {
    throw new Error(`O e-mail ${email} já pertence a uma conta de participante`);
  }

  if (usuario) {
    usuario.senha = senha;
    await usuario.save();
    console.log(`🔑 Senha do administrador ${email} redefinida.`);
  } else {
    usuario = await Usuario.create({ nome: 'Administrador', email, senha, papel: 'admin' });
    console.log(`✅ Administrador ${email} criado.`);
  }
}

criarAdmin()
  .catch((err) => {
    console.error('❌', err.message);
    process.exitCode = 1;
  })
  .finally(() => desconectarBanco());
