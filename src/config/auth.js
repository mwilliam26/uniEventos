/**
 * Configuração do JWT. Em produção, JWT_SECRET é obrigatório.
 */
const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? null : 'dev-secret-troque-no-env');
if (!JWT_SECRET) {
  throw new Error('Variável JWT_SECRET não definida. Configure o arquivo .env (veja .env.example).');
}

module.exports = {
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
};
