/**
 * Erro de aplicação com status HTTP. Lançado nos controllers e tratado
 * pelo middleware global de erros.
 */
class AppError extends Error {
  constructor(statusCode, mensagem, detalhes) {
    super(mensagem);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.detalhes = detalhes;
  }
}

module.exports = AppError;
