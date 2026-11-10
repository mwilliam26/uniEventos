const { Router } = require('express');
const controller = require('../controllers/eventoController');
const validate = require('../middlewares/validate');
const validateObjectId = require('../middlewares/validateObjectId');
const { autenticar, autenticarOpcional } = require('../middlewares/auth');
const v = require('../validations/eventoValidation');

const router = Router();

// Públicas: catálogo de eventos (com ?meus=true e login, lista os eventos do organizador)
router.get('/', autenticarOpcional, validate(v.listarEventos), controller.listar);
router.get('/:id/vagas', validateObjectId('id'), controller.vagas);
router.get('/:id', validateObjectId('id'), controller.buscarPorId);

// Qualquer usuário logado cria eventos; o restante só o organizador do evento (ou admin)
router.post('/', autenticar, validate(v.criarEvento), controller.criar);
router.get('/:id/inscritos', autenticar, validateObjectId('id'), validate(v.listarInscritos), controller.listarInscritos);
router.put('/:id', autenticar, validateObjectId('id'), validate(v.atualizarEvento), controller.atualizar);
router.delete('/:id', autenticar, validateObjectId('id'), controller.remover);

module.exports = router;
