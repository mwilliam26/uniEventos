const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const controller = require('../controllers/authController');
const validate = require('../middlewares/validate');
const { autenticar } = require('../middlewares/auth');
const AppError = require('../utils/AppError');
const v = require('../validations/authValidation');

const router = Router();

// Limita tentativas de login/cadastro (proteção contra força bruta).
// Só tentativas que falham contam, então o uso normal nunca é bloqueado.
const limitador = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) => next(new AppError(429, 'Muitas tentativas. Aguarde alguns minutos e tente novamente.')),
});

router.post('/login', limitador, validate(v.login), controller.login);
router.post('/registro', limitador, validate(v.registro), controller.registro);
router.get('/me', autenticar, controller.me);

module.exports = router;
