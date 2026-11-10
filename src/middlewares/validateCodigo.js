const AppError = require('../utils/AppError');
const { normalizarCodigo } = require('../utils/codigoInscricao');

/**
 * Valida e normaliza o parâmetro :codigo (aceita minúsculas e hífens).
 * O código normalizado fica em req.codigo.
 */
module.exports = (req, res, next) => {
  const codigo = normalizarCodigo(req.params.codigo);
  if (!codigo) {
    return next(
      new AppError(400, 'Código de inscrição inválido', [
        { campo: 'codigo', mensagem: 'O código deve ter 12 letras/números (ex.: K7Q2-M9XD-4TPA)' },
      ])
    );
  }
  req.codigo = codigo;
  next();
};
