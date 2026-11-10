const { Router } = require('express');
const controller = require('../controllers/palestranteController');
const validate = require('../middlewares/validate');
const validateObjectId = require('../middlewares/validateObjectId');
const v = require('../validations/palestranteValidation');

const router = Router();

router.post('/', validate(v.criarPalestrante), controller.criar);
router.get('/', validate(v.listarPalestrantes), controller.listar);
router.get('/:id', validateObjectId('id'), controller.buscarPorId);
router.put('/:id', validateObjectId('id'), validate(v.atualizarPalestrante), controller.atualizar);
router.delete('/:id', validateObjectId('id'), controller.remover);

module.exports = router;
