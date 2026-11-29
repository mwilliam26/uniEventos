const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const { logInicioRequisicao } = require('./config/logBanco');

const app = express();

// Atrás de proxy (Vercel/Render): necessário para o rate limit enxergar o IP real
if (process.env.NODE_ENV === 'production' || process.env.VERCEL) app.set('trust proxy', 1);

// CORS: por padrão aceita qualquer origem; em produção pode ser restrito com
// CORS_ORIGIN=https://meusite.vercel.app (várias separadas por vírgula)
const origens = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);

// Middlewares globais
app.use(cors(origens?.length ? { origin: origens } : undefined));
app.use(express.json({ limit: '1mb' }));
// Log das requisições: com LOG_DB=true, marca também a chegada (antes dos comandos no banco)
app.use(logInicioRequisicao);
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Raiz: informações básicas da API
app.get('/', (req, res) => {
  res.json({
    nome: 'UniEventos API',
    versao: '1.0.0',
    documentacao: '/api-docs (ou /api/docs)',
    status: 'online',
  });
});

// Documentação Swagger
// Disponível em /api-docs (local) e /api/docs (na Vercel, onde tudo da API fica sob /api)
const docs = swaggerUi.setup(swaggerSpec, { customSiteTitle: 'UniEventos API - Docs' });
app.get(['/api-docs.json', '/api/docs.json'], (req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, docs);
app.use('/api/docs', swaggerUi.serve, docs);

// Rotas da API
app.use('/api', routes);

// 404 e tratamento de erros (sempre por último)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
