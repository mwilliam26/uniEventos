const { Router } = require('express');
const controller = require('../controllers/meController');
const validate = require('../middlewares/validate');
const validateObjectId = require('../middlewares/validateObjectId');
const { autenticar, autorizar } = require('../middlewares/auth');
const v = require('../validations/meValidation');

const router = Router();

// Toda a área do participante exige login com papel "participante"
router.use(autenticar, autorizar('participante'));

router.get('/inscricoes', validate(v.listarInscricoes), controller.listarInscricoes);
router.post('/inscricoes', validate(v.inscrever), controller.inscrever);
router.patch('/inscricoes/:id/cancelar', validateObjectId('id'), controller.cancelarInscricao);
router.get('/perfil', controller.perfil);
router.put('/perfil', validate(v.atualizarPerfil), controller.atualizarPerfil);

module.exports = router;
