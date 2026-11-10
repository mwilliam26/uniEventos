const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

/**
 * Verifica se os parâmetros de rota informados são ObjectIds válidos.
 * Ex.: router.get('/:id', validateObjectId('id'), controller.buscar)
 */
const validateObjectId =
  (...nomes) =>
  (req, res, next) => {
    const nomesParams = nomes.length ? nomes : ['id'];
    for (const nome of nomesParams) {
      const valor = req.params[nome];
      if (!mongoose.isValidObjectId(valor) || !/^[a-f\d]{24}$/i.test(valor)) {
        return next(
          new AppError(400, `O parâmetro "${nome}" não é um ID válido`, [
            { campo: nome, mensagem: 'ID inválido: deve conter 24 caracteres hexadecimais' },
          ])
        );
      }
    }
    next();
  };

module.exports = validateObjectId;
