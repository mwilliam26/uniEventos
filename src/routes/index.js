const { Router } = require('express');
const { somenteAdmin } = require('../middlewares/auth');

const router = Router();

// Públicas / autenticação
router.use('/auth', require('./authRoutes'));

// Área do participante (login com papel "participante")
router.use('/me', require('./meRoutes'));

// Eventos: consulta pública (catálogo); escrita e dados sensíveis só para admin (ver eventoRoutes)
router.use('/eventos', require('./eventoRoutes'));

// Painel administrativo: todas as rotas exigem login de admin
router.use('/palestrantes', somenteAdmin, require('./palestranteRoutes'));
router.use('/participantes', somenteAdmin, require('./participanteRoutes'));
router.use('/inscricoes', somenteAdmin, require('./inscricaoRoutes'));
router.use('/relatorios', somenteAdmin, require('./relatorioRoutes'));

module.exports = router;
