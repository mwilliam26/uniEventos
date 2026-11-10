require('dotenv').config();

const app = require('./app');
const { conectarBanco } = require('./config/database');
const { executarMigracoes } = require('./utils/migracoes');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  try {
    await conectarBanco();

    await executarMigracoes();

    app.listen(PORT, () => {
      console.log(`🚀 UniEventos API rodando em http://localhost:${PORT}`);
      console.log(`📚 Documentação em http://localhost:${PORT}/api-docs`);
    });
  } catch (err) {
    console.error('❌ Falha ao iniciar a aplicação:', err.message);
    process.exit(1);
  }
}

iniciar();
