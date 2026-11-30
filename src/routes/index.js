const { Router } = require('express');
const { autenticar, somenteAdmin } = require('../middlewares/auth');

const router = Router();

/** GET /api — boas-vindas: o que a API oferece e onde está a documentação */
router.get('/', (req, res) => {
  const base = `${req.protocol}://${req.get('host')}`;
  res.json({
    nome: 'UniEventos API',
    descricao: 'API REST de gestão de eventos acadêmicos (CRUD com MongoDB)',
    versao: '1.0.0',
    status: 'online',
    documentacao: `${base}/api-docs`,
    autenticacao: 'POST /api/auth/login devolve um token JWT; envie-o no cabeçalho Authorization: Bearer <token>',
    recursos: {
      eventos: `${base}/api/eventos`,
      palestrantes: `${base}/api/palestrantes`,
      participantes: `${base}/api/participantes`,
      inscricoes: `${base}/api/inscricoes`,
      relatorios: `${base}/api/relatorios/resumo`,
      login: `${base}/api/auth/login`,
    },
  });
});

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
