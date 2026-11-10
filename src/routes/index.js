const { Router } = require('express');
const { autenticar, somenteAdmin } = require('../middlewares/auth');

const router = Router();

// Públicas / autenticação
router.use('/auth', require('./authRoutes'));

// Área do participante (minhas inscrições e perfil)
router.use('/me', require('./meRoutes'));

// Eventos: catálogo público; criar exige login; editar/excluir/inscritos só o organizador (ver eventoRoutes)
router.use('/eventos', require('./eventoRoutes'));

// Painel do organizador: qualquer usuário logado; cada um só enxerga o que é seu
router.use('/palestrantes', autenticar, require('./palestranteRoutes'));
router.use('/inscricoes', autenticar, require('./inscricaoRoutes'));
router.use('/relatorios', autenticar, require('./relatorioRoutes'));

// Cadastro geral de participantes: somente o super admin
router.use('/participantes', somenteAdmin, require('./participanteRoutes'));

module.exports = router;
