const { Router } = require('express');
const controller = require('../controllers/inscricaoController');
const validate = require('../middlewares/validate');
const validateObjectId = require('../middlewares/validateObjectId');
const validateCodigo = require('../middlewares/validateCodigo');
const { autorizar } = require('../middlewares/auth');
const v = require('../validations/inscricaoValidation');

const router = Router();

// Inscrever outra pessoa manualmente: só o admin (participantes se inscrevem pela área deles)
router.post('/', autorizar('admin'), validate(v.criarInscricao), controller.criar);
router.get('/', validate(v.listarInscricoes), controller.listar);
// Check-in por QR code
router.get('/codigo/:codigo', validateCodigo, controller.consultarCodigo);
router.post('/codigo/:codigo/validar', validateCodigo, controller.validarCodigo);

router.patch('/:id/cancelar', validateObjectId('id'), controller.cancelar);
router.patch('/:id/presenca', validateObjectId('id'), validate(v.registrarPresenca), controller.registrarPresenca);
router.get('/:id', validateObjectId('id'), controller.buscarPorId);
router.put('/:id', validateObjectId('id'), validate(v.atualizarInscricao), controller.atualizar);
router.delete('/:id', validateObjectId('id'), controller.remover);

module.exports = router;
