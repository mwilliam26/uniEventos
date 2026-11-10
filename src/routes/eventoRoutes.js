const { Router } = require('express');
const controller = require('../controllers/eventoController');
const validate = require('../middlewares/validate');
const validateObjectId = require('../middlewares/validateObjectId');
const { somenteAdmin } = require('../middlewares/auth');
const v = require('../validations/eventoValidation');

const router = Router();

// Públicas: catálogo de eventos (área do participante e visitantes)
router.get('/', validate(v.listarEventos), controller.listar);
router.get('/:id/vagas', validateObjectId('id'), controller.vagas);
router.get('/:id', validateObjectId('id'), controller.buscarPorId);

// Somente administrador
router.post('/', somenteAdmin, validate(v.criarEvento), controller.criar);
router.get('/:id/inscritos', somenteAdmin, validateObjectId('id'), validate(v.listarInscritos), controller.listarInscritos);
router.put('/:id', somenteAdmin, validateObjectId('id'), validate(v.atualizarEvento), controller.atualizar);
router.delete('/:id', somenteAdmin, validateObjectId('id'), controller.remover);

module.exports = router;
