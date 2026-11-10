const AppError = require('../utils/AppError');

/** Rota inexistente -> 404 */
module.exports = (req, res, next) => {
  next(new AppError(404, `Rota não encontrada: ${req.method} ${req.originalUrl}`));
};
