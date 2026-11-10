const { Router } = require('express');
const controller = require('../controllers/participanteController');
const validate = require('../middlewares/validate');
const validateObjectId = require('../middlewares/validateObjectId');
const v = require('../validations/participanteValidation');

const router = Router();

router.post('/', validate(v.criarParticipante), controller.criar);
router.get('/', validate(v.listarParticipantes), controller.listar);
router.get('/:id', validateObjectId('id'), controller.buscarPorId);
router.put('/:id', validateObjectId('id'), validate(v.atualizarParticipante), controller.atualizar);
router.delete('/:id', validateObjectId('id'), controller.remover);

module.exports = router;
