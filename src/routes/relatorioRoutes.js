const { Router } = require('express');
const controller = require('../controllers/relatorioController');
const validate = require('../middlewares/validate');
const v = require('../validations/relatorioValidation');

const router = Router();

router.get('/resumo', validate(v.resumo), controller.resumo);

module.exports = router;
