require('dotenv').config();

const app = require('./app');
const { conectarBanco } = require('./config/database');
const Inscricao = require('./models/Inscricao');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  try {
    await conectarBanco();

    // Inscrições antigas (anteriores ao QR code) recebem um código
    const migradas = await Inscricao.garantirCodigos();
    if (migradas) console.log(`🔖 ${migradas} inscrição(ões) receberam código de QR code`);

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
